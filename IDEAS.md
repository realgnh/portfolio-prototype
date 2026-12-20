# Ideas

## On standby (agreed, build once real projects are added)

- **Live demo and GitHub buttons on each project.** The data field is already reserved: `links: { demo, github }` in `src/content/projects.ts`. Nothing renders it yet. When ready, show two buttons under the project title on `src/pages/ProjectDetail.tsx` and small icons on `src/components/sections/ProjectCard.tsx`.

## Future ideas

- **"Copy link" on every section heading.** Hovering a heading shows a copy-link icon that copies a direct anchor link (e.g. `/#skills`) with a toast.
- **Quick search learns more commands.** "Email Abdalla about an internship" (opens a pre-filled email), "Open GitHub", "Show me AI projects" (opens Work filtered to AI / ML).
- **Reading-time estimate on project pages.** Show an estimated reading time at the top of each case study alongside the scroll ruler.
- **Résumé print view.** Add `@media print` styles so `/resume` prints as a clean one-page PDF with Ctrl+P and never drifts out of date.
- **Sound toggle.** Very quiet UI clicks and a level-up chime when the loading bar finishes, off by default.
- **Project "changelog" timeline.** Each project page shows dated milestones (v0.1 prototype → user test → launch).

## Content tips

- Lead with three to five real projects with different kinds of evidence. When there is no number, describe the observed outcome and how you checked it.
- Keep the About statement to one line you'd actually say out loud.
- Update "Now learning" and "Currently building" every few weeks; it's the cheapest way to make the site feel alive.
