# Platforms and Networking

This guide covers platform-specific notes and Docker networking behavior.

## Windows

Shannon built from this source runs directly on Windows, from PowerShell or Git Bash. It also runs inside WSL2.

### Native Windows

Install Node.js 22+ and Docker Desktop, and start Docker Desktop. Put your credentials in `.env` in the source folder, then run from that folder. Use `npx.cmd`, because PowerShell's default execution policy blocks `npx`:

```powershell
npx.cmd -y pnpm@10.33.0 install --frozen-lockfile
npx.cmd -y pnpm@10.33.0 build
.\shannon start -u https://your-app.com -r C:\path\to\your-repo
```

Entries in the Windows `hosts` file are not forwarded into the worker container. If your app uses a custom hostname, run Shannon inside WSL2 or use a name the container can resolve.

### WSL2

```powershell
wsl --install
wsl --set-default-version 2

# Check installed distros.
wsl --list --verbose

# If you do not have a distro, install one.
wsl --list --online
wsl --install Ubuntu-24.04

# If your distro shows VERSION 1, convert it to WSL2.
wsl --set-version <distro-name> 2
```

Install Docker Desktop on Windows and enable the WSL2 backend under **Settings > General > Use the WSL 2 based engine**.

Run Shannon inside WSL:

```bash
npx @keygraph/shannon setup
npx @keygraph/shannon start -u https://your-app.com -r /path/to/your-repo
```

Source-build equivalent:

```bash
git clone https://github.com/KeygraphHQ/shannon.git
cd shannon
cp .env.example .env
./shannon start -u https://your-app.com -r /path/to/your-repo
```

To access the Temporal Web UI, run `ip addr` inside WSL to find your WSL IP address, then navigate to `http://<wsl-ip>:8233` in your Windows browser.

Windows Defender may flag exploit code in reports as false positives. Add an exclusion for the Shannon directory or use Docker/WSL2 isolation.

## Linux

Linux works with native Docker. Shannon refuses to run as root or with `sudo`, so your user needs [access to Docker without `sudo`](https://docs.docker.com/engine/install/linux-postinstall). If output files have permission issues, ensure your user has access to the Docker socket and workspace directory.

## macOS

macOS works with Docker Desktop installed.

## Testing Local Applications

Docker containers cannot reach `localhost` on your host machine. Use `host.docker.internal` instead:

```bash
npx @keygraph/shannon start -u http://host.docker.internal:3000 -r /path/to/repo
```

Source-build equivalent:

```bash
./shannon start -u http://host.docker.internal:3000 -r /path/to/repo
```

## Custom Hostnames

If your local stack uses custom hostnames mapped in `/etc/hosts` (Linux, macOS, or WSL2), Shannon forwards those entries into the worker container at scan start.

To disable forwarding:

```bash
export SHANNON_FORWARD_HOSTS=false
```

In source-build mode, you can also add this to `.env`:

```bash
SHANNON_FORWARD_HOSTS=false
```
