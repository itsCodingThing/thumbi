use crate::ffmpeg;

use tauri_plugin_shell::process::CommandEvent;
use tauri_plugin_shell::ShellExt;

#[tauri::command]
pub async fn generate_thumbnail(
    source_file: String,
    destination: String,
    ffmpeg_path: String,
) -> Result<String, String> {
    match ffmpeg::generate_thumbnail(ffmpeg_path, source_file, destination).await {
        Ok(_) => Ok(String::from("success")),
        Err(_) => Err(String::from("failed")),
    }
}

#[tauri::command]
pub async fn reencode(
    app: tauri::AppHandle,
    source: String,
    destination: String,
) -> Result<String, String> {
    let cmd = app.shell().command("ffmpeg");

    let (mut rx, mut _child) = cmd
        .args([
            "-vaapi_device",
            "/dev/dri/renderD128",
            "-hide_banner",
            "-i",
            source.as_str(),
            "-vf",
            "scale=w=720:h=1280,format=nv12,hwupload",
            "-c:v",
            "h264_vaapi",
            destination.as_str(),
        ])
        .spawn()
        .unwrap();

    // read events such as stdout
    while let Some(event) = rx.recv().await {
        match event {
            CommandEvent::Stdout(line) => {
                println!("stdout: {}", String::from_utf8_lossy(&line));
            }
            CommandEvent::Stderr(line) => {
                println!("stderr: {}", String::from_utf8_lossy(&line));
            }
            CommandEvent::Terminated(status) => {
                println!("Exited: {:?}", status);
                break;
            }
            _ => {}
        }
    }

    Ok(String::from("success"))
}
