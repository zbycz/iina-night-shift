//! Usage: nightshift status|on|off
//! Uses the private CoreBrightness framework - macOS has no public Night Shift API.

use std::ffi::{c_char, c_void, CStr};
use std::process::ExitCode;

type Id = *mut c_void;
type Sel = *const c_void;

#[link(name = "objc")]
unsafe extern "C" {
    fn objc_getClass(name: *const c_char) -> Id;
    fn sel_registerName(name: *const c_char) -> Sel;
    fn objc_msgSend();
}

#[link(name = "CoreBrightness", kind = "framework")]
unsafe extern "C" {}

/// objc_msgSend has to be cast to the signature of the called method.
unsafe fn msg<F: Copy>() -> F {
    let f: unsafe extern "C" fn() = objc_msgSend;
    unsafe { std::mem::transmute_copy(&f) }
}

unsafe fn sel(name: &CStr) -> Sel {
    unsafe { sel_registerName(name.as_ptr()) }
}

fn run(command: &str) -> Result<(), &'static str> {
    unsafe {
        let class = objc_getClass(c"CBBlueLightClient".as_ptr());
        if class.is_null() {
            return Err("CBBlueLightClient not found");
        }
        let new: unsafe extern "C" fn(Id, Sel) -> Id = msg();
        let client = new(class, sel(c"new"));

        match command {
            "status" => {
                let get: unsafe extern "C" fn(Id, Sel, *mut [u64; 8]) -> u8 = msg();
                // bigger than the real struct; its second byte is `enabled`
                let mut status = [0u64; 8];
                if get(client, sel(c"getBlueLightStatus:"), &mut status) == 0 {
                    return Err("cannot read Night Shift status");
                }
                let enabled = status[0].to_le_bytes()[1] != 0;
                println!("{}", if enabled { "on" } else { "off" });
            }
            "on" | "off" => {
                let set: unsafe extern "C" fn(Id, Sel, u8) -> u8 = msg();
                if set(client, sel(c"setEnabled:"), (command == "on") as u8) == 0 {
                    return Err("cannot change Night Shift");
                }
            }
            _ => return Err("usage: nightshift status|on|off"),
        }
    }
    Ok(())
}

fn main() -> ExitCode {
    let command = std::env::args().nth(1).unwrap_or_default();
    match run(&command) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("{e}");
            ExitCode::FAILURE
        }
    }
}
