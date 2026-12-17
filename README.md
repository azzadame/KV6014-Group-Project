# KV6014 Group Project

## Demonstration
1. Follow the [initial setup](#initial-setup) steps.
2. Follow the [database setup](#database-setup) steps.
3. Seed the database:
   - Populate .env.local with the Supabase service role key.  
   (This can be found in the Supabase studio under Project Settings > API Keys > Secret Keys.)  
   Example:
   ```env
   VITE_SUPABASE_SERVICE_ROLE_KEY=sb_secret_N7UND••••••••••••••••
   ```
   - Run the following command to seed the database:
   ```bash
   pnpm run seed
   ```
4. Run the project using the following command:
   ```bash
   pnpm run dev
   ```

## Repository Rules
- Direct commits to main will be rejected.
  - Create a separate branch from main and commit to that instead.
    ```bash
    git checkout -b <branch_name>
    ```
    _Replace branch name with the name of the branch (e.g. SCRUM-XX-Some-Feature)_
  - Once you have completed all the work on your branch create a Pull Request (PR)
    - This request will then require a review from 1 other team member before it can be merged into main 
- The GitHub is integrated with Jira.
  - When creating a branch / commit use the Jira work item key in the name.
    - For example when working on work item `SCRUM-16`  
      Commit: `SCRUM-16 Commit Message`  
      Branch: `SCRUM-16-Branch-Name`  
      PR: `SCRUM-16 PR Title`  
      _See other [PRs](https://github.com/azzadame/KV6014-Group-Project/pulls) for examples_
  - Once a PR is created for a work item it will automatically be moved into in-review on Jira until the request is merged.
  - This helps with keeping track of who is working on what and the stage of development the feature is in.
    - If the feature you are developing does not exist on Jira, create a new work item for the current sprint.
      - Try to break down individual features you would commit into sub-tasks, in order to keep the Jira / PRs organised. 

## Contributing

### Initial Setup
1. Clone the project
   ```bash
   git@github.com:azzadame/KV6014-Group-Project.git
   ```
   Requires a github ssh key since the repository is private. ([Setup information here](https://docs.github.com/en/authentication/connecting-to-github-with-ssh)) (This step is only applicable if cloning from CLI. Using GitHub desktop or an IDE will normally handle this all for you)
2. [Install PNPM](https://pnpm.io/installation)
3. Install dependencies
   ```bash
   pnpm install
   ```

### Running the Project
Once you have installed the dependencies, run the project using the following command:
```bash
pnpm run dev
```
Then open the link provided by vite.

### Database Setup
Follow the [steps above](#initial-setup) first.

1. Install docker desktop ([here](https://docs.docker.com/desktop/setup/install/windows-install/))
2. Run the Supabase local services
   ```bash
   pnpm supabase start
   ```
3. Open the local database dashboard ([here](http://127.0.0.1:54323))
   The link should be the one provided if not check the terminal output for
   ```bash
   ╭──────────────────────────────────────╮
   │ 🔧 Development Tools                 │
   ├─────────┬────────────────────────────┤
   │ Studio  │ http://127.0.0.1:54323     │
   │ Mailpit │ http://127.0.0.1:54324     │
   │ MCP     │ http://127.0.0.1:54321/mcp │
   ╰─────────┴────────────────────────────╯
   ```
   Click the link right of `Studio`
4. Create the file `.env.local` in the root directory (Same directory that contains `package.json`)
5. Populate `.env.local` with the connection details from the local Supabase studio.  
   Click the connect button in the top left or press `O` then `C` on your keyboard.  
   Ensure that Vite is selected as the framework.  
   <img width="766" height="792" alt="supabase_connection_annotated" src="https://github.com/user-attachments/assets/05f8ca3f-b176-4a3e-8334-00c31733d463" />

### Database Migrations
To make changes to the database follow these steps:

1. Create a migration using:
   ```bash
   supabase migration new <migration_name>
   ```
   _Replace <migration_name> with the name of the migration (e.g. update_profiles_table)_
2. Edit the new `.sql` file in `supabase/migrations`
3. Apply the migrations using
   ```bash
   supabase migration up
   ```
4. If you have modified the database schema, regenerate the Typescript types using:
   ```bash
   pnpm gen-types
   ```
  > [!CAUTION]
  > Do not use --remote.  
  > Only apply migrations to the local database. Migrations will be automatically applied to production once a PR is merged into main.

### Useful Supabase Commands
- `supabase start` - Starts the local Supabase development containers
- `supabase stop` - Stop the local Supabase development containers 
- `supabase db reset` - Resets the database and applies all migrations contained within `supabase/migrations`  
  :warning: All data contained within the database will be lost. :warning:

### Shadcn/ui Components

To add shadcn/ui components first find a component using the [documentation](https://ui.shadcn.com/docs/components) then copy the command from the component page. (Make sure PNPM is selected)

For example to add a card component you would run:
```bash
pnpm dlx shadcn@latest add card
```

