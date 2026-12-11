# Release candidate installation

## Local Foundry V14
Stop Foundry. Back up the world and previous system. Extract the distribution ZIP into a temporary directory, then copy its contents into Data/systems/pota-d6mv (system.json must be directly inside that folder). Restart Foundry and create a disposable world using the system. Follow TEST-CHECKLIST.md. Do not upgrade a production world before testing.

## Hosted manifest installation / The Forge
The release ZIP has system.json at its root. Publish the ZIP and a copy of system.json to public HTTPS URLs under your control. Add the manifest and download keys to the published manifest, pointing to the actual manifest and ZIP URLs respectively. Use the manifest URL in the supported custom-system installation workflow. Forge account permissions and V14 availability must be checked on your account. No hosting or account access is provided here. Do not use placeholder URLs as installation links.

## Known limitations
No live Foundry or Forge execution. Native compendiums, custom 3D Omega face, Redo and complete Advantage/Complication automation remain pending. Starter library creates world records. Colorset registration and sheet APIs require live validation. This is unofficial and contains no official rulebook artwork or text. Preserve previous archives and world backups.
