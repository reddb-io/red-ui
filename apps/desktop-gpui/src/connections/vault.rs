use serde::{Deserialize, Serialize};
use zeroize::Zeroizing;

#[derive(Deserialize, Serialize)]
pub(super) enum Credential {
    Token(String),
    Login { username: String, password: String },
}

pub(super) enum Change {
    Keep,
    Forget,
    Save(Credential),
}

pub(super) fn seal(
    wire: &str,
    http: Option<&str>,
    credential: &Credential,
) -> Result<Vec<u8>, String> {
    let plaintext = Zeroizing::new(
        serde_json::to_vec(&(wire, http, credential))
            .map_err(|_| "O cofre não conseguiu codificar a credencial.".to_owned())?,
    );
    protect(&plaintext, true).map(|sealed| sealed.to_vec())
}

pub(super) fn open(wire: &str, http: Option<&str>, sealed: &[u8]) -> Result<Credential, String> {
    if sealed.len() > 128 * 1024 {
        return Err("A credencial salva excede o tamanho do cofre.".into());
    }
    let plaintext = protect(sealed, false)?;
    let (stored_wire, stored_http, credential): (String, Option<String>, Credential) =
        serde_json::from_slice(&plaintext)
            .map_err(|_| "A credencial salva está em um formato incompatível.".to_owned())?;
    if stored_wire != wire || stored_http.as_deref() != http {
        return Err("O endereço mudou. Entre novamente para atualizar o cofre.".into());
    }
    Ok(credential)
}

#[cfg(windows)]
fn protect(bytes: &[u8], encrypt: bool) -> Result<Zeroizing<Vec<u8>>, String> {
    use windows_sys::Win32::{
        Foundation::LocalFree,
        Security::Cryptography::{
            CRYPT_INTEGER_BLOB, CRYPTPROTECT_UI_FORBIDDEN, CryptProtectData, CryptUnprotectData,
        },
    };
    use zeroize::Zeroize;
    let length = u32::try_from(bytes.len())
        .map_err(|_| "A credencial excede o tamanho do cofre.".to_owned())?;
    let input = CRYPT_INTEGER_BLOB {
        cbData: length,
        pbData: bytes.as_ptr().cast_mut(),
    };
    let mut output = CRYPT_INTEGER_BLOB {
        cbData: 0,
        pbData: std::ptr::null_mut(),
    };
    // DPAPI binds the blob to the current Windows user. It owns the output buffer
    // until it is released with LocalFree.
    let success = unsafe {
        if encrypt {
            CryptProtectData(
                &input,
                std::ptr::null(),
                std::ptr::null(),
                std::ptr::null(),
                std::ptr::null(),
                CRYPTPROTECT_UI_FORBIDDEN,
                &mut output,
            )
        } else {
            CryptUnprotectData(
                &input,
                std::ptr::null_mut(),
                std::ptr::null(),
                std::ptr::null(),
                std::ptr::null(),
                CRYPTPROTECT_UI_FORBIDDEN,
                &mut output,
            )
        }
    };
    if success == 0 || output.pbData.is_null() {
        return Err("O cofre do Windows não abriu ou protegeu a credencial nesta conta.".into());
    }
    let result = unsafe {
        let buffer = std::slice::from_raw_parts_mut(output.pbData, output.cbData as usize);
        let result = Zeroizing::new(buffer.to_vec());
        if !encrypt {
            buffer.zeroize();
        }
        LocalFree(output.pbData.cast());
        result
    };
    Ok(result)
}

#[cfg(not(windows))]
fn protect(_: &[u8], _: bool) -> Result<Zeroizing<Vec<u8>>, String> {
    Err("O cofre nativo está disponível no Windows.".into())
}
