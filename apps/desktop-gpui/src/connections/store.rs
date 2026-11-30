use super::vault;
use crate::query;
use serde::{Deserialize, Serialize};
use std::{
    cell::RefCell,
    fs::{self, File, OpenOptions},
    path::{Path, PathBuf},
};

#[derive(Clone, Deserialize, Serialize)]
pub(crate) struct Profile {
    pub id: u64,
    pub name: String,
    pub address: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub http_address: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub http_tls_ca: Option<PathBuf>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub tls_ca: Option<PathBuf>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub(super) last_used_ms: Option<i64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    protected_credential: Option<Vec<u8>>,
}

impl Profile {
    pub(super) fn from_draft(id: u64, draft: &ProfileDraft) -> Self {
        Self {
            id,
            name: draft.name.clone(),
            address: draft.address.clone(),
            http_address: draft.http_address.clone(),
            http_tls_ca: draft.http_tls_ca.clone(),
            tls_ca: draft.tls_ca.clone(),
            last_used_ms: None,
            protected_credential: None,
        }
    }

    pub(super) fn remembered(&self) -> bool {
        self.protected_credential.is_some()
    }

    pub(super) fn credential(&self) -> Result<Option<vault::Credential>, String> {
        self.protected_credential
            .as_ref()
            .map(|sealed| vault::open(&self.address, self.http_address.as_deref(), sealed))
            .transpose()
    }
}

pub(super) struct ProfileDraft {
    pub name: String,
    pub address: String,
    pub http_address: Option<String>,
    pub http_tls_ca: Option<PathBuf>,
    pub tls_ca: Option<PathBuf>,
    pub token: Option<String>,
    pub(super) credential: vault::Change,
}

impl ProfileDraft {
    pub fn validate(name: &str, address: &str, token: &str) -> Result<Self, String> {
        let name = name.trim();
        if name.is_empty() || name.chars().count() > 80 {
            return Err("Informe um nome de 1 a 80 caracteres.".into());
        }
        let uri = query::endpoint(address)?;
        let token = token.trim();
        query::validate_token(&uri, token)?;
        Ok(Self {
            name: name.to_owned(),
            address: uri.to_string(),
            http_address: None,
            http_tls_ca: None,
            tls_ca: None,
            token: (!token.is_empty()).then(|| token.to_owned()),
            credential: vault::Change::Keep,
        })
    }

    pub(super) fn with_http(mut self, address: &str) -> Result<Self, String> {
        let address = address.trim();
        if !address.is_empty() {
            self.http_address = Some(crate::api::endpoint(address)?.to_string());
        }
        Ok(self)
    }

    pub(super) fn with_tls_ca(mut self, path: &str) -> Result<Self, String> {
        let path = path.trim();
        if !path.is_empty() {
            if query::endpoint(&self.address)?.scheme() != "reds" {
                return Err("A CA do RedWire exige um endereço reds://.".into());
            }
            let path = PathBuf::from(path);
            if !path.is_absolute() || !path.is_file() {
                return Err("Informe o caminho absoluto de um arquivo PEM da CA.".into());
            }
            self.tls_ca = Some(path);
        }
        Ok(self)
    }

    pub(super) fn with_http_tls_ca(mut self, path: &str) -> Result<Self, String> {
        let path = path.trim();
        if !path.is_empty() {
            let origin = self
                .http_address
                .as_deref()
                .ok_or_else(|| "A CA da API exige um endereço HTTPS.".to_owned())
                .and_then(crate::api::endpoint)?;
            let path = PathBuf::from(path);
            if !path.is_absolute() || !path.is_file() {
                return Err("Informe o caminho absoluto de um arquivo PEM da CA.".into());
            }
            crate::api::ServerApi::new(origin, None).with_ca_file(Some(&path))?;
            self.http_tls_ca = Some(path);
        }
        Ok(self)
    }
}

#[derive(Default, Deserialize, Serialize)]
struct Catalog {
    last_id: u64,
    profiles: Vec<Profile>,
}

pub(crate) struct ProfileStore {
    path: Option<PathBuf>,
    catalog: RefCell<Catalog>,
}

impl ProfileStore {
    pub(crate) fn workspace_path(&self) -> Option<PathBuf> {
        self.path
            .as_ref()
            .map(|path| path.with_extension("workspace.json"))
    }

    pub(crate) fn local() -> Result<Self, String> {
        let directory = std::env::var_os("LOCALAPPDATA")
            .map(PathBuf::from)
            .ok_or_else(|| "O Windows não informou a pasta LOCALAPPDATA.".to_owned())?
            .join("RedDB")
            .join("Red UI GPUI Pilot");
        fs::create_dir_all(&directory).map_err(|err| err.to_string())?;
        Self::open(directory.join("reddb-connections.json"))
    }

    pub(crate) fn open(path: PathBuf) -> Result<Self, String> {
        Ok(Self {
            catalog: RefCell::new(Self::read(&path)?),
            path: Some(path),
        })
    }

    #[cfg(any(test, feature = "visual-check"))]
    pub(crate) fn memory() -> Self {
        Self {
            path: None,
            catalog: RefCell::default(),
        }
    }

    fn read(path: &Path) -> Result<Catalog, String> {
        match File::open(path) {
            Ok(file) => serde_json::from_reader(std::io::BufReader::new(file))
                .map_err(|err| err.to_string()),
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(Catalog::default()),
            Err(err) => Err(err.to_string()),
        }
    }

    pub(super) fn list(&self) -> Vec<Profile> {
        self.catalog.borrow().profiles.clone()
    }

    fn update<T>(
        &self,
        apply: impl FnOnce(&mut Catalog) -> Result<T, String>,
    ) -> Result<T, String> {
        let Some(path) = &self.path else {
            return apply(&mut self.catalog.borrow_mut());
        };
        let lock = OpenOptions::new()
            .read(true)
            .write(true)
            .create(true)
            .truncate(false)
            .open(path.with_extension("lock"))
            .map_err(|err| err.to_string())?;
        lock.try_lock()
            .map_err(|err| format!("O catálogo de conexões está ocupado. {err}"))?;
        let mut latest = Self::read(path)?;
        let value = apply(&mut latest)?;
        let mut temp = tempfile::NamedTempFile::new_in(path.parent().expect("catalog parent"))
            .map_err(|err| err.to_string())?;
        serde_json::to_writer_pretty(temp.as_file_mut(), &latest).map_err(|err| err.to_string())?;
        temp.as_file().sync_all().map_err(|err| err.to_string())?;
        temp.persist(path).map_err(|err| err.to_string())?;
        *self.catalog.borrow_mut() = latest;
        Ok(value)
    }

    pub(super) fn save(&self, id: Option<u64>, draft: &ProfileDraft) -> Result<Profile, String> {
        let protected = match &draft.credential {
            vault::Change::Save(credential) => Some(vault::seal(
                &draft.address,
                draft.http_address.as_deref(),
                credential,
            )?),
            _ => None,
        };
        self.update(|catalog| {
            if let Some(id) = id {
                let profile = catalog
                    .profiles
                    .iter_mut()
                    .find(|profile| profile.id == id)
                    .ok_or_else(|| "Esta conexão já foi removida.".to_owned())?;
                let target_changed =
                    profile.address != draft.address || profile.http_address != draft.http_address;
                match &draft.credential {
                    vault::Change::Save(_) => profile.protected_credential = protected,
                    vault::Change::Forget => profile.protected_credential = None,
                    vault::Change::Keep if target_changed => profile.protected_credential = None,
                    vault::Change::Keep => {}
                }
                profile.name.clone_from(&draft.name);
                profile.address.clone_from(&draft.address);
                profile.http_address.clone_from(&draft.http_address);
                profile.http_tls_ca.clone_from(&draft.http_tls_ca);
                profile.tls_ca.clone_from(&draft.tls_ca);
                return Ok(profile.clone());
            }
            catalog.last_id = catalog
                .last_id
                .checked_add(1)
                .ok_or_else(|| "O catálogo atingiu o limite de perfis.".to_owned())?;
            let mut profile = Profile::from_draft(catalog.last_id, draft);
            profile.protected_credential = protected;
            catalog.profiles.push(profile.clone());
            Ok(profile)
        })
    }

    pub(super) fn remove(&self, id: u64) -> Result<(), String> {
        self.update(|catalog| {
            let index = catalog
                .profiles
                .iter()
                .position(|profile| profile.id == id)
                .ok_or_else(|| "Esta conexão já foi removida.".to_owned())?;
            catalog.profiles.remove(index);
            Ok(())
        })
    }

    pub(super) fn record_use(&self, id: u64, time: i64) -> Result<(), String> {
        self.update(|catalog| {
            let profile = catalog
                .profiles
                .iter_mut()
                .find(|profile| profile.id == id)
                .ok_or_else(|| "O perfil foi removido do histórico.".to_owned())?;
            profile.last_used_ms = Some(time);
            Ok(())
        })
    }
}
