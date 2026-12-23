# Rollcall · Student Attendance Tracker

A browser-based mini-project for the C1 Git Batch. The dashboard, six fictional students, and three sample sessions are available on the first visit.

## Run locally

Use Python 3 to serve this folder:

```sh
python -m http.server 8000
```

Open http://localhost:8000. No packages, accounts, or server database are required. Saved changes stay in this browser for this site address. Git collaboration shares source code across laptops. Each browser has its own attendance data.

## Live demonstration

1. Add a student with a fictional USN such as DEMO101.
2. Use two different dates to mark the new student present once and absent once. Use **Mark all present** to fill the roster, then change the individual status where needed.
3. Save each session and refresh. In **Reports**, the new student should show 50%. Dates before they joined the roster are excluded when they have no marked status.
4. Open the saved absent session from **Session history**, change the student to present, and save. Their rate should now show 100%.
5. Export the report as CSV and show the merged pull requests on GitHub.

## Four-person Git workflow

The team package includes a Git bundle with three branches. The extracted project folder contains the complete site for immediate demo use. For Git collaboration, clone the bundle into a separate folder:

```sh
git clone -b main rollcall-team.bundle Rollcall-git
cd Rollcall-git
git remote rename origin bundle
git remote add origin YOUR_EMPTY_GITHUB_REPOSITORY_URL
git push -u origin main
git push origin bundle/feature/dashboard:refs/heads/feature/dashboard
```

Open and merge the foundation pull request from `feature/dashboard` into `main`. The bundle's `preview/full-build` branch contains the complete reference implementation. Keep it local, or use the extracted project folder when handing the following files to teammates.

| Owner | Branch | Files |
|---|---|---|
| Team lead | `feature/dashboard` | `index.html`, `styles.css`, `app.js`, `README.md`, feature placeholders |
| Teammate 2 | `feature/students` | `features/students.js`, `features/students.css` |
| Teammate 3 | `feature/attendance` | `features/attendance.js`, `features/attendance.css` |
| Teammate 4 | `feature/reports` | `features/reports.js`, `features/reports.css` |

Each teammate clones the GitHub repository after the foundation PR is merged, creates their own branch from `main`, and replaces the two placeholder files for their feature with the supplied versions. They can make a small improvement they can explain and commit it under their own account.

```sh
git switch -c feature/students
git add features/students.js features/students.css
git commit -m "Build student roster"
git push -u origin feature/students
```

Use the corresponding branch, files, and commit message for Attendance and Reports. Open a PR per teammate, then merge Students, Attendance, and Reports in that order and run the live demo on `main`. The commit graph can be shown with `git log --oneline --graph --all`.

## Enable the pre-commit hook

Run this once after cloning the repository:

```sh
git config core.hooksPath .githooks
```

The hook checks staged changes for whitespace errors before each commit.
