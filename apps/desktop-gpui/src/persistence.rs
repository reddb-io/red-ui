use reddb_gpui::{Density, Scheme};
use serde::{Deserialize, Serialize};
use std::fs::{self, OpenOptions};
use std::path::{Path, PathBuf};

const SCHEMA_VERSION: u32 = 1;
const MAX_FILE_BYTES: u64 = 16 * 1024 * 1024;
const MAX_DOCUMENTS: usize = 256;

#[derive(Deserialize, Serialize, PartialEq)]
pub(crate) struct Draft {
    pub(crate) id: usize,
    pub(crate) filename: String,
    pub(crate) baseline: String,
    pub(crate) sql: String,
}

#[derive(Clone, Deserialize, Serialize, PartialEq)]
pub(crate) struct CollectionTab {
    pub(crate) name: String,
    pub(crate) renderer: Option<crate::renderers::Renderer>,
}

#[derive(Clone, Copy, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub(crate) enum Page {
    Cluster,
    Security,
    Analytics,
    Ask,
    Settings,
}

impl Page {
    pub(crate) fn for_destination(destination: usize) -> Option<Self> {
        match destination {
            3 => Some(Self::Cluster),
            4 => Some(Self::Security),
            5 => Some(Self::Analytics),
            6 => Some(Self::Ask),
            7 => Some(Self::Settings),
            _ => None,
        }
    }

    pub(crate) fn destination(self) -> usize {
        match self {
            Self::Cluster => 3,
            Self::Security => 4,
            Self::Analytics => 5,
            Self::Ask => 6,
            Self::Settings => 7,
        }
    }
}

#[derive(Clone, Deserialize, Serialize, PartialEq)]
pub(crate) struct Navigation {
    pub(crate) profile: u64,
    pub(crate) tabs: Vec<CollectionTab>,
    pub(crate) active: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub(crate) page: Option<Page>,
}

#[derive(Deserialize, Serialize, PartialEq)]
pub(crate) struct WorkspaceState {
    version: u32,
    pub(crate) drafts: Vec<Draft>,
    pub(crate) active: Option<usize>,
    scheme: String,
    density: Option<String>,
    pub(crate) schema_width: f32,
    pub(crate) editor_height: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub(crate) navigation: Option<Navigation>,
}

pub(crate) struct Store {
    path: PathBuf,
    saved: Option<WorkspaceState>,
}

impl WorkspaceState {
    pub(crate) fn new(
        drafts: Vec<Draft>,
        active: Option<usize>,
        scheme: Scheme,
        density: Option<Density>,
        schema_width: f32,
        editor_height: Option<f32>,
    ) -> Self {
        Self {
            version: SCHEMA_VERSION,
            drafts,
            active,
            scheme: scheme.key().into(),
            density: density.map(|density| density.key().into()),
            schema_width,
            editor_height,
            navigation: None,
        }
    }

    pub(crate) fn scheme(&self) -> Option<Scheme> {
        Scheme::ALL
            .into_iter()
            .find(|scheme| scheme.key() == self.scheme)
    }

    pub(crate) fn density(&self) -> Option<Density> {
        Density::ALL
            .into_iter()
            .find(|density| Some(density.key()) == self.density.as_deref())
    }

    fn valid(&self) -> bool {
        self.version == SCHEMA_VERSION
            && self.drafts.len() <= MAX_DOCUMENTS
            && self
                .drafts
                .iter()
                .map(|draft| draft.id)
                .collect::<std::collections::HashSet<_>>()
                .len()
                == self.drafts.len()
            && self
                .drafts
                .iter()
                .all(|draft| draft.id < usize::MAX - MAX_DOCUMENTS)
            && self.schema_width.is_finite()
            && self.editor_height.is_none_or(f32::is_finite)
            && self
                .navigation
                .as_ref()
                .is_none_or(|navigation| navigation.tabs.len() <= MAX_DOCUMENTS)
    }
}

impl Store {
    pub(crate) fn open(path: PathBuf) -> Result<Self, String> {
        Ok(Self {
            saved: read(&path)?,
            path,
        })
    }

    pub(crate) fn saved(&self) -> Option<&WorkspaceState> {
        self.saved.as_ref()
    }

    pub(crate) fn save(&mut self, state: WorkspaceState) -> Result<(), String> {
        if self.saved.as_ref() == Some(&state) {
            return Ok(());
        }
        if !state.valid() {
            return Err("O espaço de trabalho não cabe no limite de rascunhos locais.".into());
        }
        let data = serde_json::to_vec_pretty(&state).map_err(|error| error.to_string())?;
        if data.len() as u64 > MAX_FILE_BYTES {
            return Err("Os rascunhos excederam o limite de armazenamento local.".into());
        }
        let directory = self.path.parent().expect("workspace directory");
        let lock = OpenOptions::new()
            .read(true)
            .write(true)
            .create(true)
            .truncate(false)
            .open(self.path.with_extension("lock"))
            .map_err(|error| error.to_string())?;
        lock.try_lock()
            .map_err(|error| format!("O arquivo de rascunhos está em uso. {error}"))?;
        if read(&self.path)? != self.saved {
            return Err("Outra janela alterou o arquivo de rascunhos. Reabra o aplicativo para atualizá-lo.".into());
        }
        let mut temporary =
            tempfile::NamedTempFile::new_in(directory).map_err(|error| error.to_string())?;
        use std::io::Write as _;
        temporary
            .write_all(&data)
            .map_err(|error| error.to_string())?;
        temporary
            .as_file()
            .sync_all()
            .map_err(|error| error.to_string())?;
        temporary
            .persist(&self.path)
            .map_err(|error| error.to_string())?;
        self.saved = Some(state);
        Ok(())
    }
}

fn read(path: &Path) -> Result<Option<WorkspaceState>, String> {
    let file = match fs::File::open(path) {
        Ok(file) => file,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(error.to_string()),
    };
    if file.metadata().map_err(|error| error.to_string())?.len() > MAX_FILE_BYTES {
        return Err("O arquivo de rascunhos ultrapassa o limite de leitura.".into());
    }
    let state: WorkspaceState = serde_json::from_reader(file).map_err(|error| error.to_string())?;
    if !state.valid() {
        return Err("O arquivo de rascunhos é incompatível com esta versão.".into());
    }
    Ok(Some(state))
}
