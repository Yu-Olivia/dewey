# Duke Compute Cluster

Olivia Yu

## Environment and Accounts

### The Two Clusters

We do not run code on our laptops. Anything that touches the project data, or that takes more than a day, runs on a computing cluster. The cluster is a pool of shared machines (nodes). We submit a script, the scheduler picks a free node, and the script runs there while we work on something else. Two clusters are available to the department.

**DCC** (Duke Compute Cluster) is the main one. The Economics department buys space on it and most of the department’s shared data lives there. Its nodes are large. Almost all real work happens on DCC.

**ECC** is a second cluster, with smaller nodes (around 64 GB; memory and node counts as of May 2026, check the DCC docs if you suspect this is out of date). It is useful for lighter jobs or for tasks where DCC is queued, but the same code that runs cleanly on DCC will often be killed for running out of memory on ECC. Confirm with your PI which cluster a given task should use before you start. DCC is the preferred one.

### Getting Access

Two things are needed: a Duke NetID and permission to access the cluster and the project’s shared folder.

If you are a Duke student, you already have a NetID. If you are not, your PI arranges sponsored access. Cluster and shared folder access are separate requests: both go to Econ IT, usually with a confirming note from your PI.

Setup can take a few days and several emails. If you are blocked, email IT and tell your PI the same day, do not wait for the next meeting.

> **Contacts:**
>
> | | |
> |---|---|
> | NetID, sponsored access | Your PI |
> | Cluster access, shared folders, account errors | Econ IT, `helpdesk@econ.duke.edu` |
> | Questions about these pages | Olivia Yu, `olivia.yu@duke.edu` |

### Logging In

Three ways work, pick one.

*Terminal (SSH)* is the simplest. From a local terminal:

```
ssh <netid>@dcc-login.oit.duke.edu
```

ECC has its own login host (`login.econ.duke.edu`). On Mac and Linux, this is the built in Terminal app. On Windows 10 and 11, open PowerShell (or Command Prompt). Both have ssh built in since 2018, no extra software needed. Terminal is fine for submitting and checking jobs but awkward for editing files.

![A terminal after ssh to dcc-login: a password prompt, then the Duo two-factor prompt](images/dcc-ssh-login.png)
*Logging in with `ssh`: the password prompt, then Duo. Type `1` for a push to your phone*

*OnDemand* is the browser version. Go to `dcc-ondemand-01.oit.duke.edu`, log in with your NetID, and the dashboard gives you a file browser and a terminal. Beginner friendly.

*VSCode + Remote-SSH* is what most people settle on. Install VSCode and the Remote-SSH extension, add the cluster as a host, and the cluster’s filesystem opens inside the editor with a terminal at the bottom. This is the most efficient for actual coding work.

### Connecting from Off Campus: the Duke VPN

On the Duke network (Campus WiFi/DukeBlue), you can reach the login hosts directly, and the VPN is neither needed nor available. From anywhere else, home, a coffee shop, traveling, you connect through Duke’s VPN first, then log in as usual.

> **Since Dec 17, 2026:** The DCC login banner says that ssh access from off campus requires the Duke VPN or Knock, and points to `https://duke.is/ssh`. The VPN steps below are the way most people go.

1. Install the Cisco client (Cisco Secure Client, formerly AnyConnect) from the OIT software store or `https://oit.duke.edu/service/vpn/`. The macOS walkthrough is at `https://oit.duke.edu/help/articles/kb0014020/`.
2. Once it is installed, open it, type `vpn.duke.edu` (or `portal.duke.edu`), and click *Connect*.

   ![The Cisco Secure Client login dialog for vpn.duke.edu](images/vpn-login.png)
   *Cisco Secure Client: enter `vpn.duke.edu` and click Connect, then log in and clear Duo*

3. Clear Duo. You are then on Duke’s network and can `ssh` into DCC or ECC.

**If the installer will not let you check the boxes:** A common snag on reinstall: the *AnyConnect VPN* and *Diagnostics and Reporting Tool* checkboxes are greyed out, because an older client was never fully removed.

![The Installation Type step of the Cisco Secure Client installer, with greyed out packages](images/vpn-install-type.jpg)
*Installation Type step: Greyed out boxes mean a previous client is still registered*

1. Clear the leftover package from a terminal:

   ```
   sudo pkgutil --forget com.cisco.pkg.anyconnect.vpn
   ```

   The line `Forgot package 'com.cisco.pkg.anyconnect.vpn' on '/'` means it worked.

2. Then restart and reinstall.

With the VPN connected, the ordinary terminal login works from anywhere (for ECC, `ssh <netid>@login.econ.duke.edu`):

```
ssh <netid>@dcc-login.oit.duke.edu
```

Enter your password and clear Duo, the same flow as on campus.

> **DukeBlue: skip the VPN:** On the DukeBlue network, you cannot use the Duke VPN, and you do not need to, you are already inside Duke’s network. The VPN is only for connecting from outside campus.

### SSH Keys

An SSH key allows you to connect without typing a password (and without a Duo push) every time. VSCode Remote-SSH needs one to work smoothly.

1. In a local terminal, run `ssh-keygen -t ed25519`.

   ![Running ssh-keygen -t ed25519](images/ssh-keygen.png)
   *Running `ssh-keygen -t ed25519`: prompts for the key file location and a passphrase*

2. Press Enter to accept the default location. Set a passphrase when prompted.

   ![Full output after the key pair is generated](images/ssh-keygen-done.jpg)
   *Full output after the key pair is generated, including the fingerprint and the random art*

3. Show the *public* key with `cat ~/.ssh/id_ed25519.pub` and copy it.
4. Add it to your Duke profile at `https://idms-web-selfservice.oit.duke.edu/advanced`, under *Manage Your Public SSH Keys*.

   ![Duke's Advanced IT Options page](images/ssh-duke-advanced-options.png)
   *Duke’s Advanced IT Options page. Click Manage Your Public SSH Keys*

   ![The text box for the public key](images/ssh-add-key.png)
   *The text box for pasting the contents of `id_ed25519.pub`, then Add Key*

5. Reconnect. If no password is requested, it worked.

   ![Reconnecting with the key in place](images/ssh-add-keychain.jpg)
   *Reconnecting with the key in place: no password requested*

> **Keep keys private:** Share only the `.pub` file. Never share the private key (the file without `.pub`), and never your NetID password.

### OnDemand and the DCC Desktop

The terminal is fine for submitting jobs and reading logs, but not really ok for Stata. Stata’s variable browser, dataset window, and graphs all need a GUI, and SSH alone will not give you one. OnDemand solves this.

It puts a full Linux desktop inside a browser tab, running on a real compute node, and you start Stata from there exactly as you would on your laptop. No SSH client setup. Useful when you want to look at a dataset interactively, or when you are on a borrowed machine (eg. computer in library) and your SSH keys are not there.

To start a session:

1. Open `https://dcc-ondemand-01.oit.duke.edu` and log in with your NetID. Complete the Duo push.
2. In the top menu, hover *Interactive Apps* and pick *DCC Desktop* from the dropdown.

   ![The DCC OnDemand home page](images/ondemand-home.png)
   *The OnDemand home page. DCC Desktop is under Interactive Apps*

3. On the form, set *Account* to `econ` and *change Partition from the default* `common` *to* `econ`. Fill in the number of hours and memory you need. Leave GPUs at `0`. Click *Launch*.

   ![The DCC Desktop form](images/ondemand-desktop-form.png)
   *The DCC Desktop form, with both Account and Partition set to `econ`. The default Partition is `common`, which is not what you want*

4. You land on the *My Interactive Sessions* page. The job sits in *Queued* for a moment and then shows *Running*. Click the blue *Launch DCC Desktop* button.

   ![The session card while queued](images/ondemand-session-queued.png)
   *The session card while the job is queued*

   ![The session card once running, with the Launch DCC Desktop button](images/ondemand-session-launch.png)
   *A session in Running. The hostname `dcc-econ-ferc-u-ab25-1-4` confirms it is on an `econ` partition node. Click Launch DCC Desktop*

5. A new tab opens with a Linux desktop. Right click the background, choose *Open Terminal Here*, and run `/hpc/group/econ/common/bin/stata-mp`. Stata’s banner appears in the same terminal and the GUI opens up.

   ![The remote desktop with the right-click menu open](images/ondemand-open-terminal.jpg)
   *Right click the desktop background, then Open Terminal Here*

   ![The terminal with the stata-mp command typed](images/ondemand-stata-command.jpg)
   *The Stata binary typed at the prompt*

   ![Stata's banner in the terminal](images/ondemand-stata-started.jpg)
   *Stata started inside the DCC Desktop terminal*

6. When you are done, go back to *My Interactive Sessions* and click *Delete*. If you forget, the node stays held until your requested time runs out.

> **Switch Partition off the default:** The OnDemand form defaults *Partition* to `common`, not `econ`. `common` is the campus wide pool and your job will queue behind every other Duke user. The `econ` partition is reserved for the department and is almost always free. Always change it.

Stata is licensed software, so it does not appear in `module avail`. The binary path is the same one used inside batch jobs:

```
/hpc/group/econ/common/bin/stata-mp
```

See [Modules and Stata](DCC#modules-and-stata) below for more.

### VSCode Remote-SSH

For daily use connect to `dcc-cpu`, see [Connect to a Compute Node, Not the Login Node](DCC#connect-to-a-compute-node-not-the-login-node). The steps below set the extension up.

This is what most people end up using day to day.

The Remote-SSH extension makes VSCode treat the cluster’s filesystem like a local folder: the file tree on the left, the editor in the middle, and the terminal at the bottom all run against DCC. You edit, save, run, and look at output without ever leaving the window.

The SSH key from the previous subsection is what keeps this quick. Without it you would Duo Push every time you save a file.

To set it up:

1. Install VSCode from `https://code.visualstudio.com` if you do not already have it.
2. Open the Extensions panel (the four square icon on the left bar, or `Cmd+Shift+X` on Mac, `Ctrl+Shift+X` on Windows). Search `Remote-SSH`. Install the one published by Microsoft. The publisher matters, there are many copy cat extensions with similar names.

   ![The Extensions panel with Remote-SSH in the search box](images/vscode-extension-install.png)
   *Microsoft Remote - SSH extension*

3. Open the Command Palette (`Cmd+Shift+P` on Mac, `Ctrl+Shift+P` on Windows). Type `Remote-SSH: Connect to Host` and select it. Enter `<netid>@dcc-login.oit.duke.edu`.

   ![The Command Palette with Remote-SSH: Connect to Host highlighted](images/vscode-connect-to-host.jpg)
   *Command Palette with Remote-SSH: Connect to Host*

   ![The Enter SSH Connection Command box](images/vscode-ssh-command.png)
   *The connection command: `<netid>@dcc-login.oit.duke.edu`*

4. VSCode asks where to save this host. Pick `~/.ssh/config` (your user-level SSH config), not the system one. This way you do not need admin permission.

   ![The list of SSH configuration files to update](images/vscode-ssh-config.png)
   *Pick the config file in your home folder*

   ![The Host added notice](images/vscode-host-added.png)
   *The Host added notice, with Connect*

5. A new VSCode window opens and Duo pushes you on your phone. Approve it. When the bottom left status bar shows `SSH: dcc-login.oit.duke.edu`, you are in.

   ![The status bar after a successful connection](images/vscode-status-bar.png)
   *The bottom left status bar after a successful connection. `SSH: dcc-login.oit.duke.edu`*

6. *File*, then *Open Folder*, then enter the project path, for example `/hpc/group/econ/<project>/`. The Open Folder dialog browses the *cluster’s* filesystem, not your laptop’s.
7. Open the integrated terminal with *Terminal*, then *New Terminal* (or ``Ctrl+` ``). The prompt looks like `<netid>@dcc-login-01:/hpc/group/econ/<project>$`. This terminal runs on the cluster’s login node, the same as if you had opened a fresh SSH session.

> **If the command does not show up:** After installing the extension, the *Remote-SSH: Connect to Host* command may not appear in the Command Palette until VSCode reloads. Run *Developer: Reload Window* once and try again.

The integrated terminal in VSCode runs on a *login node*, not a compute node. Login nodes are shared with everyone on the cluster, so do not run real computation there.

Use `sbatch` for batch jobs or open an interactive session for testing. The login node is fine for editing, version control, and quick checks of file sizes.

### Connect to a Compute Node, Not the Login Node

DCC policy no longer allows VSCode to connect to a login node.

When you open a Remote-SSH window on `dcc-login`, VSCode starts a server process there and leaves it running after you close the window, which loads the shared login node. Research Computing monitors this and will email you to stop it.

The supported way is to connect through a proxy that puts your VSCode session on a *compute* node, requested automatically through Slurm. The old `dcc-login` method in the steps above is kept only to explain the figures, use the proxy below instead.

**Set it up once:**

1. Add a host block to your local `~/.ssh/config`. Replace `<netid>`:

   ```
   Host dcc-cpu
     User <netid>
     ProxyCommand ssh -o ConnectTimeout=300 <netid>@dcc-login.oit.duke.edu bash /usr/local/bin/dcc-ssh-proxy.sh --name cpu --partition scavenger,common
     ConnectTimeout 300
     StrictHostKeyChecking no
     UserKnownHostsFile /dev/null
     LogLevel ERROR
     ServerAliveInterval 30
   ```

2. In VSCode, set a longer connect timeout, since waiting for a Slurm node takes more than the 15 second default: Command Palette, then *Preferences: Open User Settings (JSON)*, add:

   ```
   "remote.SSH.connectTimeout": 300
   ```

3. Connect as before, but pick `dcc-cpu` from the host list, Not `dcc-login`: The first connect submits a Slurm job and takes a few seconds, later connects reuse it. The status bar then reads `SSH: dcc-cpu`.

   ![settings.json with the connect timeout, and the status bar reading SSH: dcc-cpu](images/vscode-dcc-cpu.png)
   *`settings.json` with `"remote.SSH.connectTimeout": 300`, and the status bar showing `SSH: dcc-cpu`, so the VSCode session runs on a compute node, not the login node*

> **The session folder is the same:**
> - Paths unchanged: `/hpc/group/econ/...`, `/work/<netid>/...`
> - Heavy jobs: still `sbatch`, Not the VSCode terminal
> - Only change: The connection target moves from the login node to a compute node

**If you still have processes on a login node:** Old VSCode servers may still run there. Research Computing’s email names which node. To clear them, from your laptop `ssh` into that node and kill them, repeat for each node named (`dcc-login-01` to `-05`):

```
for i in $(ps -ef | grep $USER | grep vscode | grep -v grep | awk '{print $2}'); do kill -9 $i; done
```

Then delete the cached server, so it does not come back, and confirm the node is clean:

```
rm -rf ~/.vscode-server
ps -u $USER | grep vscode
```

- The second line should print nothing, meaning no VSCode process is left on that node.
- Also delete the `dcc-login` entry from your `~/.ssh/config` and from VSCode’s recent host list, so you do not connect there again by habit.

### Pulling Results from the Cluster

Heavy jobs belong on the cluster. Plotting belongs on your laptop, where the figure window is right there and a rerun costs two seconds.

The bridge between the two is `rsync`, and a useful trick is that you can call `rsync` from inside Matlab or Stata. Matlab’s `!` prefix passes the rest of the line to the shell. Stata’s `!` (or the longer `shell` command) does the same.

A plotting script can start with one line that pulls the freshest results from DCC into the local Dropbox folder, then continues with the plot commands. Rerunning the whole script syncs and replots. Nothing has to be manually downloaded.

A typical line at the top of a Matlab plotting script:

```
!rsync -avzu <netid>@dcc-login.oit.duke.edu:\
  /hpc/group/econ/<project>/<your_ra>/results/ \
  ~/Dropbox/<project>/results/
```

The important things do the work:

- `-a` preserves timestamps and permissions.
- `-v` prints each file that moves. Matlab’s Command Window or Stata’s results pane shows exactly what just got updated.
- `-z` compresses the transfer on the wire.
- `-u` is the one that makes the script idempotent. Files already newer on the local side are left alone. Rerunning costs nothing if nothing changed on the cluster.
- `--dry-run` shows what *would* copy, transfers nothing. Useful the first time, when you are not sure the source path is right.

> **Use `--dry-run` when the path is new:** When the source path is one you have not used before, add `--dry-run` on the first call. Nothing transfers, but the verbose output lists every file the real call would pull. Once the list looks right, drop the flag and run again.

The same pattern works in Stata. Put `! rsync -avzu ...` at the top of a `.do` file and the freshest cluster output is in place before `use` loads anything.

### Moving Data Between Clusters and the 75 Day Clock

DCC deletes files in `/work` that have not been touched for about 75 days. Two consequences:

1. A file copied from ECC keeps its ECC modification time, so it can be wiped within days of arriving: `touch` everything you transfer.
2. `/work` must not hold the only copy of anything. Keep a backup on ECC, Dropbox, or the group folder, and keep the scripts that rebuilt the file ready.

To pull a tree from ECC into your DCC `/work`, from a DCC login node:

```
rsync -avz --dry-run \
  <netid>@login.econ.duke.edu:/econ/<project path>/ \
  /work/<netid>/<project>/
# drop --dry-run once the listing looks right
find /work/<netid>/<project> -type f -exec touch {} +
```

- The `find ... touch` line resets the 75 day clock on everything that arrived.
- Run the transfer inside `tmux` or `screen`: a login session that drops mid-copy leaves a partial file that `rsync` resumes on the next call.

### Folders on the Cluster

When you log in, you see three areas, each with a different purpose.

**Home** is 25 GiB and backed up. Keep code, small files, and personal scripts here.

**Work** is a large scratch space with a 75-day limit; the login banner asks you to aim for under 10 TiB. Useful for intermediate data files during a run. Work is wiped on a rolling basis (about every 75 days), so it must Not hold the only copy of anything. The banner says it plainly: “Purge policy in effect; remove data when analyses complete”.

**The Econ group folder** (`/hpc/group/econ/`) is shared by the whole group: 4.9 TiB, 69% full on Dec 30, 2026. Each project has a subfolder here, and several other groups in the department also use this space, so be conservative about what you create and never delete or overwrite files that are not yours.

![Logging in to the DCC. The banner ends with the storage use](images/dewey-dcc-login-storage.jpg)
*The login banner, Dec 30, 2026. The three lines at the end are the storage use of home, the group folder and work*

To see how the shared space is being used:

```
du -h --max-depth=1 | sort -hr | head -10
```

### Project Folders and the `<name>_ra` Convention

Inside the Econ group folder, each project has its own directory (`<project-a>/`, `<project-b>/`, and so on). Some you can write to, some are read only. Check with `ls -lh`.

Do not work directly inside a project’s shared files. Create a personal folder inside the project, named `<your_name>_ra/`, and do all your work there. When your PI signs off on what you have done, they copy the relevant files into the main project folder. This way you cannot accidentally break someone else’s pipeline, and the boundary between yours and shared is always visible.

### Sharing Your Work: Folder Permissions

After you create your `<name>_ra/` folder, give the rest of the group permission to read and edit what is inside. By default a new folder is created with permissions that let only you write to it, which means teammates can see the folder but cannot open or run anything in it. Your PI needs to be able to read your code, and other RAs sometimes need to copy a file from your folder into theirs. So you open it up.

The standard command is:

```
cd /hpc/group/econ/<project>/<name>_ra/
chmod 775 *.*
```

The first line steps you into your folder. The second sets permission `775` on every file with an extension in that folder. The three digits read left to right:

- `7`: you (owner): read, write, execute
- `7`: group (the Econ group): read, write, execute
- `5`: everyone else on the cluster: read and execute, no write

> **When `*.*` is not enough:** The pattern `*.*` matches only files that contain a dot in their name (`run.do`, `results.mat`). It does not match subfolders or files with no extension (a stray `Makefile`, a script called `run` with no suffix, an entire `results/` subdirectory). If your folder has any of those, use `chmod -R 775 .` instead, which applies the permission recursively to everything inside the current folder.

Run the `chmod` command again any time you copy a fresh batch of files in. New files arrive with your account’s default permissions, which usually do not include group write, and your PI ends up unable to edit them.

A word on which way to choose. `775` is the right default for the Econ group: collaborators in Econ can edit, outsiders on the cluster can read but not change anything. You will sometimes see `777` (everyone can write) in older scripts. `777` works but is overkill, since no one outside the Econ group has a reason to write into its folders. Stick with `775` unless someone tells you otherwise.

### Handing Your `/work` Data to Another RA

`chmod 775` above opens a group folder. Your `/work/<netid>/` is different: it is private (`drwx------`), so another RA cannot read it at all until you open it. The clean way is two steps: grant them read with `setfacl`, then let them pull a copy into their own `/work` with a small batch job. Below, `<ra>` is the other RA’s NetID.

First, from your side, grant the read. `setfacl` opens the folder to one named user only, more precise than `chmod`, which opens it to the whole group:

```
setfacl -m u:<ra>:--x /work/<netid>
setfacl -R -m u:<ra>:rX /work/<netid>/<project>
```

- `--x` on `/work/<netid>`: let them pass through the top folder, without listing it.
- `-R rX`: recursively, read every file and enter every subfolder under `<project>/`.
- Check it worked (as the other RA): `head -c1 <some file> >/dev/null && echo "READ OK"`.

Then, from the other RA’s side, they pull the tree into their own `/work` with a batch job. A copy this size is slow, so it runs through `sbatch`, not on the login node:

```
mkdir -p /work/<ra>/<project>
cat > pull.sh <<'EOF'
#!/bin/bash
#SBATCH -p econ
#SBATCH --mem=8G
#SBATCH -t 200:00:00
#SBATCH --mail-type=END,FAIL
#SBATCH --mail-user=<ra>@duke.edu
#SBATCH -o pull_%j.out
rsync -avP --exclude='/logs/' /work/<netid>/<project>/ /work/<ra>/<project>/
EOF
sbatch pull.sh
squeue -u <ra>
tail -f pull_<jobid>.out
```

- `rsync -avP`: archive mode, verbose, and resume a dropped transfer on the next call.
- `--exclude='/logs/'`: skip the log folder, it is not data.
- To move only one task’s input, point `rsync` at that subfolder instead of the whole tree.

## Running Jobs

### Modules and Stata

Software on the cluster is loaded as *modules*. To see what is available, run `module avail`. To load something, `module load <name>` (for example, `module load Julia/1.9.2`). To make a module load automatically each time you log in, add the `module load` line to your `~/.bashrc`.

Stata is licensed, so it does not appear in `module avail`. The binary lives at:

```
/hpc/group/econ/common/bin/stata-mp
```

For batch jobs, call `stata-mp` (the multiprocessor version) with `-b do yourfile.do`.

### Interactive Jobs

An interactive job gives you a live session on a compute node. Request one with:

```
srun -p econ --mem=4G --pty bash -i
```

Once you are on the node, load modules and run code line by line. Interactive jobs time out after roughly twelve hours, and they hold a node for as long as they last, so exit (`exit` or `Ctrl-D`) when you are done.

The purpose of an interactive session is to test and debug. Real runs go through batch jobs.

### Batch Jobs

A batch job is a script (a `.sh` file) that the cluster runs unattended. The script begins with a series of `#SBATCH` directives that tell the scheduler what resources to give the job and where to write its logs. Submit it with:

```
sbatch your_file.sh
```

The directives that matter most:

| Directive | What it does |
|---|---|
| `--job-name` | Name shown in `squeue`. |
| `--partition` | Which pool of nodes to use. |
| `--mem` | Memory per task. Raise it if the job gets killed for OOM. |
| `--time` | Wall clock limit. The job is killed once it passes. |
| `--array` | Run many tasks in parallel, see below. |
| `--output`, `--error` | Where to write the standard output and error logs. |
| `--mail-type`, `--mail-user` | Optional email alerts on begin/end/fail. |

A real submission script. Three array sizes live in one file, the inactive two are prefixed with `##` to comment them out:

```
#!/bin/bash
#SBATCH -e min_test_mme.err
#SBATCH -o min_test_mme.out
#SBATCH --mem=5G # 5 GB RAM
#SBATCH --time=200:00:00 # 200 hours of run time at most.
#SBATCH --partition=econ  --account=econ
#SBATCH --mail-type=begin        # send email when job begins
#SBATCH --mail-type=end          # send email when job ends
#SBATCH --mail-type=fail         # send email if job fails
#SBATCH --mail-user=<netid>@duke.edu
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1

# Note that this needs to be submitted with the array notation
# min testing
#SBATCH --array=1-99

# ex-post screen
##SBATCH --array=1-51
# initial quality screen
##SBATCH --array=1-31


module load Matlab
matlab -nodesktop -r 'cluster_min_test; exit'
```

A few things to notice in that script:

- `--mem=5G` is the per task memory request. Raise it if the job dies with an OOM kill.
- `--time=200:00:00` is the wall clock limit. Generous here because the inner Matlab call is slow.
- `--mail-type=begin/end/fail` sends an email on each event. Useful when an array runs overnight.
- `--array=1-99` launches 99 tasks in parallel. The two `##SBATCH --array=...` lines below it are *alternative* array sizes the script’s author left in place by commenting them out with a second `#`.
- `module load Matlab` then `matlab -nodesktop -r '...'` loads the module and runs Matlab headless on the assigned node.

Before you submit anything, make sure the code runs interactively on a small case. A failed batch job costs queue time and confuses the logs. Claude and other LLMs are useful for drafting `sbatch` scripts. Still, read what they produce before submitting.

> **Point TMPDIR at /work for big Stata jobs:** Stata writes its large temporary files (sorts, merges) to the node’s local `/tmp`, which is small and shared. On a big panel this fills the disk and kills the job with an I/O error that looks nothing like a memory problem. Two lines in the dispatcher, before the Stata call:
>
> ```
> mkdir -p /work/<netid>/tmp_stata
> export TMPDIR=/work/<netid>/tmp_stata
> ```
>
> The same applies to Matlab’s `tempdir`.

### Slurm Arrays

A Slurm array runs the same script many times in parallel: one task per dataset, per bootstrap draw, per parameter value. Add `#SBATCH --array=1-40` and the scheduler launches forty tasks. Inside each task, `$SLURM_ARRAY_TASK_ID` holds the index, which the script uses to pick the right input file or parameter.

Always test with `--array=1-1` first. A typo in a single task run is a small annoyance, but the same typo across forty tasks wastes forty times the resources, and the error logs come back forty times identical.

### Monitoring Jobs

To see your own jobs:

```
squeue -u <netid>
```

The output shows which jobs are running, which are pending, and which are waiting for resources.

![Output of squeue -u for an array job](images/slurm-squeue.png)
*`squeue` output. Five `make_pan` tasks are running (`R`), the rest are pending behind the job array task limit*

The columns to read first:

- `JOBID`: the job’s id. For arrays, `2908_3` means task 3 of array job 2908.
- `NAME`: the `--job-name` from the script.
- `ST`: status. `R` running, `PD` pending.
- `TIME`: elapsed wall clock.
- `NODELIST(REASON)`: which node it runs on, or why it is still pending.

In the example: `2908_1` through `2908_5` are running, `2908_[6-40%5]` is pending because the array has a concurrency limit of five tasks on ECC at a time, DCC works the same way but allows more.

> **A file existing does Not mean the run succeeded:** Stata writes the output file at the end of each regression, so a partially failed array leaves a partial set of results that looks complete at a glance. Before you use the outputs:
> 1. Count the family: `ls <outdir> | wc -l` against the expected number of tasks
> 2. Grep the `.out` logs for errors: `grep -l "error" <logdir>/*.out`
> 3. Only then plot or hand off the results

### Cancelling Jobs

Three forms cover almost everything.

| | |
|---|---|
| Cancel one job | `scancel <jobid>` |
| Cancel a whole array | `scancel <arrayid>` |
| Cancel one task only | `scancel <arrayid>_<index>` |

Submit the wrong script or the wrong array size, cancel quickly. The queue is shared.

## When Things Go Wrong

This is the section you will come back to most, because most failed jobs are memory or time problems, not bugs. The instinct to build early is to look at the failure mode first, before you start hunting for a bug in the code.

### Read the Log First

When a job fails, the answer is almost always in its log files. The output log (`-o`, usually `.out`) contains what the program printed, and the error log (`-e`, usually `.err`) contains where and why it stopped. Both are written to the location specified in the `#SBATCH` directives, typically a `logs/` subfolder next to the submission script.

The workflow when a job fails is the same every time:

1. Open the `.err` (and if needed the `.out`) for the failed task.
2. Find the *first* error. Later errors are often consequences of the first one.
3. Note the exit code.
4. Only then decide whether the cause is a code bug, a memory problem, or an environment problem.

### Exit Codes

A handful of exit codes cover almost every failure we see:

| Code | Meaning |
|---|---|
| `0` | Success |
| `9:0` | Out of memory. Slurm killed the job. Not a code bug. |
| `TIMEOUT` | The job exceeded its `--time` limit. Raise the limit, or split the script. |
| Stata `r(###)` | A real code or data error inside Stata, the number identifies the issue. |

`9:0` is the one you might see most. It is not a code bug, the job simply needed more memory than the node had available. Sometimes the data file itself is too large for a single run, in which case the script needs to be split (`main1.do`, `main2.do`, and so on) rather than rewritten.

One thing to know about memory failures in an interactive or GUI session: they do not always land in a log file the way a batch failure does. If Stata runs out of memory while you are working interactively, you often will not find a clean error line in a `.err` file. Instead the session itself goes into a red OOM state. The absence of a log line does not mean the problem was something else, an interactive OOM just reports itself differently from a batch one.

### Why You Probably Don’t Have a Code Bug

Many failed jobs are memory or time problems, not bugs. It is worth building the instinct early, before you spend a day hunting for a bug that does not exist.

For `reghdfe`, a within transformation can need roughly three to four times the dataset size in memory. Many interaction variables held in memory at once add even more. A 60 GB panel running on a 200 GB node leaves much less headroom than it looks.

When a job hits OOM:

1. Drop columns the analysis does not use and lower the array’s concurrency so fewer tasks compete for memory at once.
2. Split the script only if a single task still does not fit (Recommended).

When a job hits TIMEOUT:

1. Slurm killed it because it exceeded `--time`. Raise the limit.
2. Estimate the right limit by timing one small task in `srun`, then multiplying by your array size with about thirty percent headroom.
3. If even one task cannot finish under the cluster’s wall clock cap, split the script (`step1.do`, `step2.do`).

A typical OOM pattern is that the small datasets finish cleanly and only the larger ones fail with `9:0`. That clean size threshold is the fingerprint of a memory problem, not a bug. The example below shows the pattern explicitly.

![The .err file of a failed task: one line ending in Killed](images/slurm-err-killed.png)
*The `.err` file for a failed task. The only useful line just says `Killed`, which does not tell you why*

![sacct output for the array: requested memory, peak memory, state of each task](images/slurm-sacct-memory.jpg)
*`sacct` on the same job. Twenty array tasks, all asking for `--mem=60G`. Task 4 peaked at 60.1 GB and **COMPLETED**. Most others peaked at 63 to 68 GB, exceeded `--mem`, and got **FAILED 9:0** (OOM). Task 3 hit the twelve hour wall clock and got **TIMEOUT 0:0***

The `sacct` command is the one that tells you which kind of failure occurred. The general form is:

```
sacct -j <jobid> --format=JobID,JobName,State,ExitCode,MaxRSS,ReqMem,Elapsed
```

`MaxRSS` is the peak memory the task actually used. `ReqMem` is what it asked for. When `MaxRSS` exceeds `ReqMem`, the job is killed. When `Elapsed` hits `--time`, the same thing happens.

### When OOM Survives Everything Else

Suppose you have already dropped the columns you do not need, split the file, and lowered the array concurrency, and a `reghdfe` task is *still* pushing over 200 GB.

At this point, the memory pressure is coming from inside the regression itself, not from the data, and `reghdfe` has a few options that trade speed for a smaller footprint. Here is the order for reaching for them, from first to last resort:

1. **Add `compact`.** This tells `reghdfe` to hold less in memory during the within transformation. It is the first thing to try because it costs you almost nothing.

   ```
   reghdfe `varname' `ind', a(week_end `level_var') vce(cluster `clust') compact
   ```

2. **Turn off acceleration with `accel(none)`.** The acceleration is what makes `reghdfe` fast, so switching it off slows the job down, but it also lowers the peak memory. Pair it with a `poolsize` if the dataset is wide:

   ```
   reghdfe `varname' `ind', a(`fe1' `fe2') vce(cluster `clust') compact accel(none) poolsize(1)
   ```

   `poolsize` controls how many variables are partialled out at once. A smaller pool means less memory at any given moment and a slower run.

3. **`compress` the data first, as the last troubleshooting step.** Before the `reghdfe` call, run `compress`. Stata will downcast each variable to the smallest type that holds its values (a `double` that only ever stores small integers becomes a `byte`), which can shrink the dataset substantially with no loss. Put it before the regression, not after.

All three make the same trade off: you give up speed to fit under the memory cap.

Reach for them only after the cheaper moves (dropping columns, splitting, lowering concurrency) have not been enough, and add them one at a time, so you can see which one actually got you under the limit.

### When You Actually Do Have a Code Bug

Sometimes it really is a bug. After you have ruled out memory and time, here is how to find it without spending a day on it.

**Change one thing at a time.** If a task that used to work now fails, the most useful move is to check what was different. Look at Git history, Dropbox version history, or your last notes to figure out what changed since the last successful run.

**Shrink the input.** If an array of forty tasks all fail in the same place, the bug is in the script, not in the data. Test with `--array=1-1`, and if you can, swap the dataset for a tiny one (a 1% sample, or the first 1000 rows). A bug that reproduces in three seconds is a bug you can fix in five minutes, a bug that reproduces in three hours can take all day.

**Print, do not watch and wait.** In Stata, use `display` and `tabulate` at key steps. In Matlab, drop the semicolons or add `disp(...)`. The point is to find out where the values stop being what you expected, not to read the code top to bottom hoping the bug becomes obvious.

**Interactive sessions are for this.** Open `srun -p econ --mem=4G --pty bash -i`, load the module, run the script line by line until something behaves unexpectedly. This is the fastest debugger we have.

**Read the first error, not the last.** Stata errors cascade: one missing variable produces ten downstream errors. Scroll to the top of the error log first.

### How to Ask for Help Without Wasting Anyone’s Time

A good question gets a fast answer. Four key things:

1. What you were doing: which script, which cluster, which task.
2. What happened: the exact error line and the exit code.
3. What you already tried.
4. The log file, or the ten relevant lines of it.

Compare a slow question (“my job failed, what do I do?”) with a fast one: “`<script>.do` task 12 on DCC failed with exit `9:0`; the log shows OOM; the panel is around 70 GB. Should I split the file?” The second one can be answered in a line.

## Gurobi Setup

Gurobi is a commercial optimization solver, free for academics. The OPEC project’s QP solver runs on it, so you will need a working license. This section records how to install and license it.

### Register and Request

Go to `https://www.gurobi.com`, create an account with your `@duke.edu` email. In the User Portal go to *Licenses*, then *Request*. Choose the *Academic* tab.

You will see a few license types.

![Gurobi's Request License page, Academic tab, with three license cards](images/gurobi-license-types.png)
*The Academic tab: WLS Academic, Named-User Academic and Take Gurobi With You*

- **Named-User Academic**: License to one user on one machine. It needs an academic network (campus WiFi/Duke VPN) once during installation to activate. After that, it works offline. **This is the one we need.**
- **WLS Academic**: This is the type you would use on the DCC, not locally.

### Copy the License Key

After clicking, Gurobi will show you a confirmation with a license ID and a `grbgetkey` command. This command is how you will pull the license back into your machine in a later step.

![Gurobi's confirmation that a license was created, with the grbgetkey command](images/gurobi-license-created.png)
*The confirmation, with the `grbgetkey` command to copy*

> **Do not run `grbgetkey` until Gurobi is installed:** The `grbgetkey` command is part of the Gurobi software you install in the next section. Right now, you only have a license waiting on Gurobi’s server, nothing on your laptop yet.

### Install the Software

Log in at `https://www.gurobi.com`, go to *Downloads*, then *Gurobi Optimizer*, and pick the installer for your computer.

#### Pick the Right Installer

- **Mac:** Choose *macOS Universal2*. Universal2 is a single package that runs natively on both M1/M2/M3 or Intel Mac.
- **Windows:** Choose *x64 Windows*.
- **Linux:** Choose *x64 Linux* or *arm64 Linux* depending on your machine’s chip.

Download the installer and run it: It installs to a versioned folder, on Mac this is something like `/Library/gurobi1302/macos_universal2/`, which is the path you will `cd` into for the MATLAB step later.

### Activate the License

After the software is installed, the `grbgetkey` command now exists on your machine.

#### Run `grbgetkey`

Make sure you are on the campus network or Duke VPN, open a terminal, and paste the `grbgetkey` command from your license page.

![The grbgetkey command on the license page](images/gurobi-grbgetkey-command.png)
*The `grbgetkey` command on the license page*

> **Where to put the license command on your system:**
> 1. **Mac/Linux:** Paste `grbgetkey` into Terminal
> 2. **Windows:** Paste it into the *Start/Run* menu or a Command Prompt

![A terminal running grbgetkey: the license is retrieved and written to gurobi.lic](images/gurobi-grbgetkey.jpg)
*`grbgetkey` in Terminal: the license file is retrieved and written to the home folder*

If it asks where to store the license file, press Enter to accept the default location.

### Test whether this Works

#### From the Command Line

Two commands:

1. Confirm found:

   ```
   gurobi_cl --version
   ```

2. Solve one of the bundled example models:

   ```
   gurobi_cl /Library/gurobi1302/macos_universal2/examples/data/coins.lp
   ```

![gurobi_cl --version and the solve of coins.lp in a terminal](images/gurobi-cl-solve.jpg)
*`gurobi_cl --version`, then the bundled model `coins.lp` solved*

#### Julia (JuMP)

If you use Julia, install the bindings once from the Julia REPL:

```
using Pkg
Pkg.add("Gurobi")
Pkg.add("JuMP")
```

![Julia adding the Gurobi and JuMP packages](images/gurobi-julia-install.png)
*Adding Gurobi and JuMP in Julia*

Test one line model to confirm Gurobi is the solver behind JuMP:

```
using JuMP, Gurobi
model = Model(Gurobi.Optimizer)
@variable(model, x >= 0)
@objective(model, Max, x)
@constraint(model, x <= 3)
optimize!(model)
value(x)
```

![A JuMP model solved by Gurobi, value(x) returning 3.0](images/gurobi-julia-jump.jpg)
*The one line model solved by Gurobi: `value(x)` returns 3.0*

#### MATLAB

In the MATLAB Command Window, `cd` into the Gurobi MATLAB folder and run `gurobi_setup`, then `savepath` so the change survives a restart:

```
cd /Library/gurobi1302/macos_universal2/matlab
gurobi_setup
savepath
cd /Library/gurobi1302/macos_universal2/examples/matlab
mip1
```

The first three lines install and save the path.

![The MATLAB Command Window after gurobi_setup and savepath](images/gurobi-matlab-setup.png)
*`gurobi_setup` and `savepath` in MATLAB*

The last two run a bundled example to confirm the interface works:

![The MATLAB Command Window after running mip1](images/gurobi-matlab-mip1.png)
*The bundled example `mip1`: status OPTIMAL*

### Set Up Gurobi on the DCC

The local setup above (Named-User license + `grbgetkey`) does not work on the Duke Compute Cluster.

A Named-User license is tied to one machine’s host ID and is not valid on a shared cluster, and the installer you downloaded is for macOS. On the DCC, you need a different license type and the Linux build, installed in your home space.

#### Why the Local Setup Does Not Transfer

- **License:** You need a **WLS Academic** license, not Named-User. A compute node fetches a token over the internet each run, so it works on shared and changing nodes.
- **Build:** Use *x64 Linux*, **Not** the Mac Universal2 installer. The DCC runs Intel/AMD chips on AlmaLinux 9.
- **Location:** Install into `/hpc/home` (persistent). **Not** `/work` (files untouched for 75 days are auto-deleted), and **Not** `/hpc/group/econ` if it is near full.

> **Your local license still works:** Leave the local Named-User setup alone. The two license types can be held at the same time and are both free. The WLS license is only for the cluster.

#### Create a WLS License

In the User Portal go to *Licenses*, then *Request* and choose the *WLS Academic* option. On the license page, confirm *Container/machine deployment* is checked. This is the type that runs on the cluster.

![The Web License Manager with the Create an API Key dialog](images/gurobi-wls-license.png)
*The WLS license page, with Container/machine deployment checked*

#### Download the License File

Open the WLS Manager at `https://license.gurobi.com/manager`, go to *Licenses*, and click `DOWNLOAD` on your license row. You get a `gurobi.lic` that already contains the three connection fields (`WLSACCESSID`, `WLSSECRET`, `LICENSEID`).

![The Download License File Confirmation dialog](images/gurobi-wls-download-confirm.png)
*The download confirmation. The Download button is at the foot of the license’s panel*

![The API Key created dialog](images/gurobi-wls-api-key.png)
*The API key dialog: the only time the license file can be downloaded*

> **Two gotchas:** The file often downloads silently into your `Downloads` folder with no on-screen message, so check there before assuming it failed. Do **Not** use `grbgetkey` for a WLS license, that command is only for Named-User.

#### Install Gurobi on the Cluster

Log in to the cluster, then check whether a module already exists (empty output means it does not, so install it yourself):

```
ssh <netid>@dcc-login.oit.duke.edu
module avail gurobi
```

Download the *x64 Linux* build into your home directory and unpack it:

```
cd ~
wget https://packages.gurobi.com/13.0/gurobi13.0.2_linux64.tar.gz
tar xzf gurobi13.0.2_linux64.tar.gz
```

![wget of the Linux build on a login node, then tar xzf](images/gurobi-dcc-wget.png)
*The Linux build downloaded into the home folder and unpacked*

#### Set Environment Variables

Add the paths to `.bashrc` so every new shell finds Gurobi, then reload it:

```
cat >> ~/.bashrc << 'EOF'
export GUROBI_HOME=$HOME/gurobi1302/linux64
export PATH=$GUROBI_HOME/bin:$PATH
export LD_LIBRARY_PATH=$GUROBI_HOME/lib:$LD_LIBRARY_PATH
export GRB_LICENSE_FILE=$HOME/gurobi.lic
EOF
source ~/.bashrc
```

#### Upload the License File

Copy the `gurobi.lic` from your laptop to the cluster. Run this on your **Mac** terminal, not on the DCC:

```
scp ~/Downloads/gurobi.lic <netid>@dcc-login.oit.duke.edu:~/gurobi.lic
```

> **Use the WLS file:** Upload the WLS `gurobi.lic`, Not the local Named-User one. The Named-User file is bound to your Mac’s host ID and is rejected on the cluster.

#### Test on a Compute Node

Never run computation on the login node. Request an interactive compute node (replace `econ` with a partition you have access to):

```
srun --pty -p econ -c 2 --mem=4G -t 30 bash
```

Wait until the node is allocated and the prompt changes from `dcc-login-..` to a compute node name (`dcc-core-..`). Then run:

```
gurobi_cl --license
gurobi_cl $GUROBI_HOME/examples/data/coins.lp
```

![srun to a compute node, gurobi_cl --license and the solve of coins.lp](images/gurobi-dcc-test.png)
*On a compute node: `Academic license`, then `Optimal solution found`*

Seeing `Academic license` followed by `Optimal solution found` confirms the compute node reached the WLS server and solved. This is the step most likely to fail, so confirm it before running real jobs.

> **`srun` opens a new shell:** The two `gurobi_cl` lines must be typed *after* the node is allocated, not pasted together with the `srun` line, or they run on the login node instead. If the new shell reports `command not found`, it did not load your `.bashrc`: run `source $HOME/.bashrc` first.

#### MATLAB and Julia on the DCC

The interfaces are set up the same way as locally, pointing at the Linux install:

- **MATLAB:** `module load Matlab/R2024a`, then in MATLAB `cd $HOME/gurobi1302/linux64/matlab`, run `gurobi_setup`, then `savepath`.
- **Julia:** `module load Julia/1.11.0`, then `Pkg.add("Gurobi")`. It finds `GUROBI_HOME` automatically.
- **Real jobs:** submit through an `sbatch` script with `#SBATCH -p econ`, and `source $HOME/.bashrc` inside the script so `GRB_LICENSE_FILE` is set.

## Command Cheat Sheet

| Task | Command |
|---|---|
| **Log in** | |
| Log in to DCC | `ssh <netid>@dcc-login.oit.duke.edu` |
| Log in to ECC | `ssh <netid>@login.econ.duke.edu` |
| **Software and Stata** | |
| List available software | `module avail` |
| Load software | `module load <name>` |
| Run a `.do` in batch | `/hpc/group/econ/common/bin/stata-mp -b do <file>.do` |
| Run Stata with no `.do` file | `stata-mp -q -b do /dev/stdin << 'EOF' ... EOF` |
| **Submit jobs** | |
| Submit a batch job | `sbatch <file>.sh` |
| Submit with arguments | `sbatch <file>.sh <arg1> <arg2>` |
| Test an array first | `#SBATCH --array=1-1` |
| Run only some array tasks | `sbatch --array=23-24 <file>.sh` |
| **Check jobs** | |
| See your jobs status | `squeue -u <netid>` |
| Cancel one job | `scancel <jobid>` |
| Cancel an array | `scancel <arrayid>` |
| Cancel one array task | `scancel <arrayid>_<index>` |
| Check finished job | `sacct -j <jobid> --format=JobID,State,Elapsed,MaxRSS,ReqMem` |
| Check job history by date | `sacct -u <netid> -X --starttime 2026-05-01 --endtime 2026-07-25` |
| Check account limits and QOS | `sacctmgr show assoc where user=<netid> format=Account,Partition,MaxJobs,QOS` |
| **Files, logs, disk** | |
| List by time, newest last | `ls -lht <path>` |
| List names and sizes | `find <path> -name "*.dta" -printf "%f\t%s\n"` |
| Search the code | `grep -rEn "pattern" /hpc/group/econ/<project>/code/ --include=*.do` |
| Read the tail of a log | `tail -80 <logfile>` |
| Loop over products | `for p in <a> <b> <c>; do ... done` |
| Copy on same machine | `cp <file> /hpc/group/econ/<project>/<name>_ra/` |
| Refresh a whole tree | `find /work/<netid>/<project> -type f -exec touch {} +` |

## Terminology

| Term | Meaning |
|---|---|
| DCC | Duke Compute Cluster, run by Duke OIT. The main cluster. |
| ECC | The second cluster used by the department, smaller nodes than DCC. |
| NetID | Your Duke identity, used to log in to everything. |
| Node | One computer in the cluster. A login node is for submitting and checking, a compute node actually runs your code. |
| Slurm | The scheduler that decides when and where your jobs run. |
| Partition | A named pool of nodes you submit to (`--partition`). |
| Batch job | A job submitted via a script and run unattended (`sbatch`). |
| Interactive job | A live session on a compute node, for debugging (`srun`). |
| Array job | One script run many times in parallel, one task per index. |
| OOM | Out of memory. The job needed more memory than the node had and was killed. Exit code `9:0`. |
| MaxRSS | Peak memory the task actually used. Reported by `sacct`. |
| ReqMem | Memory the task asked for via `--mem`. When `MaxRSS > ReqMem`, the task is killed. |
| Module | A piece of software you load on demand with `module load`. |
| reghdfe | A Stata command for regressions with high dimensional fixed effects, large memory needed on large panels. |
| Panel | A dataset indexed by unit and time (for example, store × week). |
| .ster file | A Stata file storing saved estimation results. |

The canonical reference for cluster commands, partitions, and quotas is the DCC documentation at `oit-rc.pages.oit.duke.edu/rcsupportdocs/dcc/`. Check there if anything on this page seems out of date.
