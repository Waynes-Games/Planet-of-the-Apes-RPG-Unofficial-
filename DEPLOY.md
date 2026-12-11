# Deployment guide — RC1
1. Create a public GitHub repository named pota-d6mv (only publish material you have rights to distribute). Extract this repository ZIP and upload its contents, including hidden .github directory, to the repository root. GitHub Desktop or git can preserve hidden files.
2. Enable GitHub Actions. Run Build release assets manually from Actions. Download and extract the resulting foundry-release-assets artifact.
3. Create a GitHub release with tag v1.0.0-rc.1 (must match system.json), mark as prerelease, and attach BOTH system.json and pota-d6mv.zip from the artifact. Publish. The build generates URLs using your actual repository name; it does not publish automatically.
4. Open the manifest URL in a private browser window and confirm it returns JSON; verify the download URL works too. Use the manifest URL in your Forge custom-system installation workflow if supported by your account. Consult https://forge-vtt.com/ for current support and account requirements.
5. Create a disposable world, run docs/TEST-CHECKLIST.md, and record errors. Do not upgrade a production world until tested.

Local build (Node 22, zip and unzip required): node tools/package.mjs OWNER/REPO v1.0.0-rc.1
The dist folder contains the two release assets. No actual hosting, Forge installation, or live Foundry validation has been performed. No official rulebook or artwork is included. Existing RC1 mechanics are unchanged.
