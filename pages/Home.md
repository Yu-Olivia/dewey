# Dewey Data

Olivia Yu

Dewey is a data platform for academic research. Duke Economics pays for an institutional subscription, so you do Not pay for any dataset. This page records how to find, filter and download Dewey data, with the Infutor tables as the example. The [Duke Compute Cluster](DCC) page covers the cluster.

## Get an Account

You join the department account through an invitation.

### Accept the Invitation

1. Find the email from `noreply@mail.deweydata.io` titled “Project Invitation: Join Duke Department of Economics on Dewey”. If you do not have one, ask your PI.
2. Click *Create Account*.
3. Sign up with your `@duke.edu` email.

![The invitation email](images/dewey-invite-email.png)
*The invitation email. Click Create Account*

### Fill In the Profile

1. After you sign in, go to *Account*, then *Profile*.
2. Fill in *Position*, *Anticipated Graduation Date*, *Department* and *Research Areas*.

![The Profile page under Account](images/dewey-profile.png)
*The Profile page under Account*

## Find a Dataset

The Catalog lists every dataset in the subscription.

### Search the Catalog

1. Click *Catalog* in the left menu.
2. Type a provider or a topic into the search box.

A search for “Infutor” returns two datasets:

- **Total Consumer Insights:** 3 tables (Auto Ownership, Consumer Profiles, Property Data).
- **Consumer Address History:** 1 table, the home addresses of U.S. adults over time.

![Searching Infutor in the Catalog](images/dewey-catalog-search.png)
*Searching “Infutor” in the Catalog*

### Read the Dataset Page

Click a dataset to open its page. The page has four parts:

- **Summary:** What the data are.
- **Collection Methodology:** How the provider collects the data.
- **Observation Level:** What one row is.
- **Box on the right:** The number of tables, the DOI and how often Dewey refreshes the data. Consumer Address History is refreshed monthly, on the 4th.

![The Consumer Address History page](images/dewey-address-history-overview.jpg)
*The Consumer Address History page*

Two buttons at the bottom right:

- **Get Sample:** Download 100 rows as a CSV. Use it to look at the columns before you filter.
- **Get Data:** Open the page where you filter the full table (see [Customize the Table](Home#customize-the-table)).

### Pick a Table

Datasets with several tables have a dropdown next to *Get Sample*. Pick the table there. Total Consumer Insights has three.

![The table dropdown on the Total Consumer Insights page](images/dewey-tci-tables.png)
*The table dropdown on the Total Consumer Insights page*

> **Cite by table:** Each table has its own DOI. Cite only the tables you use.

### Check the Documentation and Dictionary

Read these before you filter:

- **Documentation tab:** Coverage, methodology and the date fields, with an FAQ at the end.
- **Data Dictionary:** One row per column, with its *Value Type*, an *Example Value* and *Rows Populated*.
- **Data Preview:** 100 rows and the size of the full table.

![The Documentation tab of Consumer Address History](images/dewey-address-history-documentation.jpg)
*The Documentation tab of Consumer Address History*

![The Data Dictionary and Data Preview](images/dewey-address-history-dictionary.png)
*The Data Dictionary and Data Preview further down the page*

> **Read Rows Populated:** It is the share of rows that have a value. A low share means the column is mostly empty: `DECEASEDCD` has a value in only 5% of rows.

### Open the Sample

The sample in Excel:

- **Rows:** One row per person.
- **Columns:** Sorted by name, so `address10` comes right after `address`.

![The 100 row sample of Consumer Address History, opened in Excel](images/dewey-address-history-sample.jpg)
*The 100 row sample of Consumer Address History, opened in Excel*

## Customize the Table

Most tables are too big to download whole, so you filter them first and download only the rows you need. Unless you want your Dropbox to explode...

### Open the Filters

Click *Get Data*. The top of the page shows the row count and file size.

![The Customize Data page of Consumer Address History, with no filter](images/dewey-customize-no-filter.png)
*The Customize Data page of Consumer Address History, with no filter*

Consumer Address History has 20 filters, two for each of the up to 10 addresses on a record:

- **Address 1:** `CITY`, `STATE`
- **Address 2:** `CITY2`, `STATE2`
- **Up to address 10:** `CITY10`, `STATE10`

![The filter list](images/dewey-filter-list.png)
*The filter list*

### Add a Filter

1. Click *+* next to a field.
2. Type a value. Each value becomes a chip.
3. Click *Generate data preview*. The row count and file size update.

![A PA chip under STATE, waiting for Generate data preview](images/dewey-filter-pending.png)
*A PA chip under `STATE`, waiting for Generate data preview*

![STATE = PA](images/dewey-filter-pa.png)
*`STATE` = PA*

![STATE = DE](images/dewey-filter-de.png)
*`STATE` = DE*

> **Filters match substrings:** A filter keeps a row if the field contains the value. Case does Not matter. For two letter state codes this is no problem. For cities it is: `York` also keeps `New York`. Put a value with a comma in quotes.

### Combine Filters

Chips and fields combine in different ways:

- **Several chips in one field:** OR. `STATE` = PA, DE keeps everyone whose first address is in PA or in DE.
- **Several fields:** AND. `STATE` = PA and `STATE2` = DE keeps only people whose first address is in PA and whose second address is in DE.

![STATE = PA and STATE2 = DE](images/dewey-filter-pa-state2-de.png)
*`STATE` = PA and `STATE2` = DE*

AND keeps far fewer rows than either state alone.

| Filter | Rows | Size |
|---|---|---|
| None | 768,723,494 | 72.72 GB |
| `STATE` = PA | 30,531,469 | 2.9 GB |
| `STATE` = DE | 2,616,341 | 253.5 MB |
| `STATE` = PA and `STATE2` = DE | 90,595 | 8.8 MB |

### When the Preview Fails

Dewey runs one preview at a time. A new preview fails with “Your preview couldn’t be generated” while the last one is still running. To fix it:

1. Wait for the running preview to finish.
2. Click *Try again*.

![The preview error](images/dewey-preview-error.png)
*The preview error. Try again is on the right of the message*

> **No download before a preview:** You can download only after a preview succeeds. Until then, the rows under the message are the standard sample, Not your filtered rows.

### The 80% Rule

Dewey asks you to filter some tables below 80% of their total rows. For Consumer Profiles:

- **Total:** 256,599,447 rows.
- **Target:** Below 205,279,557 rows (80% of the total).
- **Color:** The row count is orange above the target and turns green below it.

![Consumer Profiles above the 80% target](images/dewey-profiles-over80.png)
*Consumer Profiles above the 80% target*

`STATE` = PA, DE brings Consumer Profiles below the target.

![Consumer Profiles with STATE = PA, DE](images/dewey-profiles-filtered.png)
*Consumer Profiles with `STATE` = PA, DE*

### Save the Table

1. Click *Add Table to Project*.
2. In *Save customized table*, fill in:
   - **Custom Name:** The download folder takes this name in lowercase with hyphens (`profiles_PA_DE` becomes `profiles-pa-de`).
   - **Filters:** Check that the filters are the ones you set.
   - **File type:** CSV or Parquet.
   - **Select projects:** Tick the project, or click *New Project*.
3. Click *Save and process*.

![Save customized table for profiles_PA_DE](images/dewey-save-table.png)
![The File type dropdown](images/dewey-save-filetype.png)
*Save customized table for `profiles_PA_DE`, and the File type dropdown*

> **CSV or Parquet:**
> - **CSV:** Stata reads it with `import delimited`. The files arrive as `.csv.gz`, so unzip them first (`gunzip *.csv.gz`).
> - **Parquet:** Smaller and keeps the column types. Only StataNow reads it directly (`import parquet`). Older Stata needs Python (`pandas.read_parquet`) to convert it first.
>
> We saved `profiles_PA_DE` as CSV.

## Set Up a Project

A project holds the tables you saved and the people who can download them.

### The Projects Page

Click *Projects* in the left menu. The *My Subscription* box shows the limits of the subscription:

- **Active projects:** 3 at most.
- **Downloaders:** 3 at most.

![The Projects page](images/dewey-projects-list.png)
*The Projects page*

### Datasets in the Project

Open a project. The *Datasets* tab lists the tables saved to it. Our project, *Teacher Commute Address Match*, holds:

- **Total Consumer Insights:** `profiles_PA_DE` (from Consumer Profiles) and Property Data.
- **Consumer Address History:** The address history table.

![The Datasets tab of Teacher Commute Address Match](images/dewey-project-datasets.png)
*The Datasets tab of Teacher Commute Address Match*

### Add Team Members

1. Open the *Team* tab.
2. Click *Invite*.
3. Enter the person’s email and click *+*.
4. Click *Send*. The person shows as *Pending* until they accept.

![The Team tab](images/dewey-project-team.png)
*The Team tab. Invite is on the right*

![The invite window, with one email added](images/dewey-invite-members.png)
*The invite window, with one email added*

## Download the Data

The browser download stops at 2 GB. Anything larger goes through the Bulk API.

### Get the API Command

1. In the project, click *Get data* on the table.
2. Under *Delivery Type*, choose *Bulk API*.

![The download window for a table over 2 GB](images/dewey-download-too-large.png)
*The download window for a table over 2 GB*

The window gives you three things:

- **API URL:** The address of your saved table. Its last part (`prj_..._cdst_...`) is the ID the one-liner downloads.
- **API Key:** Your personal key. Dewey shows it **only once**, so copy it right away. If you lose it, click *Issue New Key*.
- **One-liner:** A ready-to-run command. Replace `YOUR_API_KEY` with your key.

![The Bulk API window](images/dewey-bulk-api.jpg)
*The Bulk API window: API URL, Issue New Key and the one-liner*

The one-liner needs `uv`, a Python tool manager. Three ways work and give the same files. Pick one:

- **Your laptop:** You work locally.
- **The DCC:** You work on the DCC. The files go straight into `/work`.
- **Laptop, then DCC:** The files are already on your laptop. Copy them up with `scp`.

### Download to Your Laptop

1. Make a folder and install `uv`:

   ```
   mkdir -p ~/Downloads/dewey_test
   cd ~/Downloads/dewey_test
   curl -LsSf https://astral.sh/uv/install.sh | sh
   uv --version
   ```

2. Check that `uv --version` prints a version number.

   ![Installing uv on a Mac](images/dewey-local-uv-install.png)
   *Installing `uv` on a Mac*

> **`source: no such file or directory`:** The installer may print this. Ignore it.

3. Run the one-liner:

   ```
   uvx --python 3.13 --from deweypy dewey --api-key YOUR_API_KEY \
     speedy-download prj_6mo7vd93__cdst_7vx9ysnobd9bsqmh
   ```

4. Press Enter at the directory prompt to save into `./dewey-downloads`. The program downloads 8 files at a time, with a progress bar for each.

   ![The download in progress](images/dewey-local-download-progress.png)
   *The download in progress*

5. Wait for `Downloaded data directory: dewey-downloads/profiles-pa-de`. The download is done.

   ![The finished download](images/dewey-local-download-done.png)
   *The finished download*

> **Messages you can ignore:**
> - `HTTP/2 is not supported ... using HTTP/1.1 instead`: Harmless.
> - `Skip existing: True`: The command skips files it already downloaded. If the download stops halfway, run the same command again.

6. Check the size and the number of files:

   ```
   ls -lh ~/Downloads/dewey_test/dewey-downloads/profiles-pa-de | head -5
   du -sh ~/Downloads/dewey_test/dewey-downloads/profiles-pa-de
   ls ~/Downloads/dewey_test/dewey-downloads/profiles-pa-de | wc -l
   ```

   You should see 2.4G and 64 files.

   ![Checking the download on the laptop](images/dewey-local-check.png)
   *Checking the download on the laptop*

   ![The three tables of our project in Finder](images/dewey-local-folder-sizes.png)
   *The three tables of our project in Finder*

> **Three sizes for one table:** Dewey says 2.38 GB, `du` says 2.4G and Finder says 2.56 GB. The files are the same 2,557,277,503 bytes. Finder counts 1 GB as 1000³ bytes, and `du` and Dewey count it as 1024³.

### Download Straight to the DCC

1. Log in. From off campus, connect to the [Duke VPN](DCC#connecting-from-off-campus-the-duke-vpn) first.

   ```
   ssh <netid>@dcc-login.oit.duke.edu
   ```

   ![Logging in to the DCC](images/dewey-dcc-login-storage.jpg)
   *Logging in to the DCC. The banner ends with the storage use*

2. Make a folder in `/work` and install `uv`:

   ```
   mkdir -p /work/<netid>/dewey_test
   cd /work/<netid>/dewey_test
   curl -LsSf https://astral.sh/uv/install.sh | sh
   export PATH="$HOME/.local/bin:$PATH"
   uv --version
   ```

   - `export PATH=...`: The installer puts `uv` in `~/.local/bin`. This line lets the shell find it.

   ![Installing uv on the DCC](images/dewey-dcc-uv-install.png)
   *Installing `uv` on the DCC*

3. Start a `tmux` session, so the download keeps running if your connection drops:

   ```
   tmux new -s dewey
   ```

   - **Leave:** Press `Ctrl-b`, then `d`. The download keeps running.
   - **Come back:** `tmux attach -t dewey`.

4. Inside `tmux`, run the same one-liner.

   ![The one-liner inside tmux](images/dewey-dcc-tmux-start.png)
   *The one-liner inside `tmux`. The green bar at the bottom is `tmux`*

5. Press Enter at the directory prompt.

   ![The directory prompt](images/dewey-dcc-download-dir.png)
   *The directory prompt*

   ![The download in progress on the DCC](images/dewey-dcc-download-progress.png)
   *The download in progress on the DCC*

   ![The finished download on the DCC](images/dewey-dcc-download-done.png)
   *The finished download on the DCC*

6. Check the size and the number of files:

   ```
   ls -lh /work/<netid>/dewey_test/dewey-downloads/profiles-pa-de | head -5
   du -sh /work/<netid>/dewey_test/dewey-downloads/profiles-pa-de
   ls /work/<netid>/dewey_test/dewey-downloads/profiles-pa-de | wc -l
   ```

   ![Checking the download on the DCC](images/dewey-dcc-check.png)
   *Checking the download on the DCC*

7. List the columns without unzipping a file:

   ```
   cd /work/<netid>/dewey_test/dewey-downloads/profiles-pa-de
   zcat consumer-profiles_0_0_0.csv.gz | head -1 | tr ',' '\n' | head -20
   zcat consumer-profiles_0_0_0.csv.gz | head -1 | tr ',' '\n' | wc -l
   ```

   The count is 315, the same as on the Dewey page.

   ![The first 20 column names and the column count](images/dewey-dcc-columns.jpg)
   *The first 20 column names and the column count*

### Download to Your Laptop, Then Copy to the DCC

1. On the DCC, make the target folder:

   ```
   mkdir -p /work/<netid>/dewey_test2
   ```

2. On your laptop, copy the folder up with `scp`:

   ```
   cd ~/Downloads/dewey_test
   scp -r dewey-downloads/profiles-pa-de \
     <netid>@dcc-login.oit.duke.edu:/work/<netid>/dewey_test2/
   ```

3. Enter your password and clear Duo. `scp` then copies the files one by one.

   ![scp after the Duo login](images/dewey-scp-upload.png)
   *`scp` after the Duo login*

   ![The end of the copy](images/dewey-scp-upload-end.png)
   *The end of the copy*

4. On the DCC, check the copy:

   ```
   ls -lh /work/<netid>/dewey_test2/profiles-pa-de | head -5
   du -sh /work/<netid>/dewey_test2/profiles-pa-de
   ls /work/<netid>/dewey_test2/profiles-pa-de | wc -l
   ```

   ![Checking the copy on the DCC](images/dewey-scp-check.png)
   *Checking the copy on the DCC*

### Read the Files

The files arrive as `.csv.gz` shards, or as Parquet. Three habits from the Infutor code keep a 3 GB table out of memory.

**Read only the columns you need, by name from the header.** A shard is one `.csv.gz` file:

```
with gzip.open(f, "rt", newline="") as fh:
    r = csv.reader(fh)
    head = next(r)
    col = {c: i for i, c in enumerate(head)}
    for row in r:
        pid, gender = row[col["PID"]], row[col["GENDER"]]
```

- **Header:** Gives each column its index once, so a changed column order does not break the code.
- **Shards:** Read in parallel, one process per file, with `multiprocessing.Pool`.

**Read a Parquet file one row group at a time:**

```
pf = pq.ParquetFile(f)
for g in range(pf.num_row_groups):
    df = pf.read_row_group(g, columns=["ADDRID", "AVM_ESTIMATE"]).to_pandas()
```

- **Row groups:** One fits in memory, the whole file need not.
- **Columns:** Only the named ones are read.

**Cut a table with no state column to a state through an ID.** The property table has no state or ZIP, so the `ADDRID` of every PA or DE address is collected from the address history first, then each row group keeps the rows whose `ADDRID` is in that sorted array:

```
pos = np.minimum(np.searchsorted(addrids, addrid), len(addrids) - 1)
keep = addrids[pos] == addrid
```

- **Sorted array:** `searchsorted` finds each `ADDRID` in log time.
- **Result:** 4,091,589 of 89,127,921 properties for PA and DE.

## Where to Put the Data

Dewey tables are large, and the DCC folders are shared. [Folders on the Cluster](DCC#folders-on-the-cluster) describes the three folders. For Dewey data:

- **Home (`/hpc/home/<netid>`):** Too small for Dewey data.
- **Group (`/hpc/group/econ`):** Do Not download Dewey data here. The whole department shares it, and it was 69% full on Dec 30, 2026.
- **Work (`/work/<netid>`):** Download here. Mind the [75 day clock](DCC#moving-data-between-clusters-and-the-75-day-clock).

> **Record the download date:** Dewey refreshes its tables every month. The same filter can give a different row count on a different day:
> - **Dec 12, 2026:** `STATE` = PA, DE gave 33,087,523 rows.
> - **Dec 30, 2026:** The PA and DE counts in [Customize the Table](Home#customize-the-table) add up to 33,147,810 rows.
>
> Write the download date next to your files.

> **Delete your test downloads:** Once a test download checks out, delete it:
>
> ```
> rm -rf /work/<netid>/dewey_test /work/<netid>/dewey_test2
> ```

## How to Add Your Dataset Page

Each dataset has one page. To add yours, you touch three things: your page in `pages/`, your pictures in `images/`, and one line in `nav.md`. Everything can be done in the browser on GitHub. Every commit to `main` rebuilds the site on its own. There is nothing to install or run.

1. Open `pages/Presenter-2.md` on GitHub, copy its text, then *Add file*, *Create new file* in `pages/`, named `<Your-Dataset>.md`. Paste, keep the headings (The Data, Getting It, Reading the Files, What We Explored, your result sections, What to Keep, Appendix), replace the italic prompts with your text and the placeholder picture with yours.
2. Put the title on the first line (`# Your Dataset`) and your name on the line after it.
3. In `images/`, *Add file*, *Upload files*: your pictures, named `<dataset>-<what>.png`, at most 1200 px wide.
4. Open `nav.md`, click the pencil, change your `Presenter N` line to `- [Your Dataset](Your-Dataset)`. The name in brackets is the file name without `.md`.
5. Each edit ends with *Commit changes* to `main`. A minute later the site shows your page.

To edit a page later, open it in `pages/`, click the pencil, commit. The pages are plain Markdown. `README.md` in the repository lists the subset to use and how to preview the site on your own machine.

> **Checks:**
> - **Headings:** Every template heading answered, the italic prompts gone.
> - **Pictures:** Named `<dataset>-<what>.png`, at most 1200 px wide. No other person’s name, NetID or email in a picture.
> - **Writing:** Short sentences, common words, no semicolons. A bullet is a label, a colon and a short fragment.
