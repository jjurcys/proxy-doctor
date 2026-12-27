# Proxy Doctor for Adobe Premiere Pro

Batch attach proxies when **Relink others automatically** misses clips. Match MP4 originals to MOV proxies, remove suffixes such as `_Proxy`, and distinguish duplicate filenames across shooting days and cameras.

[Download the free preview](https://github.com/jjurcys/proxy-doctor/releases/latest/download/ProxyDoctor.ccx) · [Watch the 20-second walkthrough](web/demo.mp4) · [Report a problem](https://github.com/jjurcys/proxy-doctor/issues/new)

![Proxy Doctor matching rules using sample paths](web/poster.png)

## 20 clips, one filename

How do you tell which Shot000.mp4 belongs to which proxy? [See the folder mapping case study](https://proxy-doctor.onrender.com/duplicate-proxy-filenames/?utm_source=github&utm_medium=organic&utm_campaign=field_guide), [download the five-page guide](web/field-guide/Proxy-Doctor.pdf) or [inspect the 1,000 verified paths](web/field-guide/results.csv).

## Test on a copy first

1. Download the CCX. Double-click it and follow the Creative Cloud prompts. In Premiere open Window → UXP Plugins → Proxy Doctor.
2. Save a separate project backup. Premiere cannot undo proxy attachment.
3. Scan the project and add your proxy folders. For matching directory trees, expand Matching rules and select Fill common folder paths. Check the proposed roots.
4. Review the paths and skip unwanted matches. Confirm duration, audio channels and playback compatibility separately. Matching uses paths only.
5. Run a dry run. The free preview includes unlimited reports and 10 trial attachments total across projects on this installation, in project order. Each attempt uses one credit, including failed attempts. Filters do not limit the batch.
6. Save the manifest and verify the resulting links. Restore links only handles previously linked clips. Reopen the backup to recover originally unlinked clips.

## Test coverage

The development panel was tested in Premiere 27.0.1 on macOS with 1,000 generated, silent clips across five camera folders and four days. With directory mapping, all 1,000 saved links matched the expected files. That run used an uncapped development build. The video shows a simulated walkthrough. Clean CCX installation, Windows and other Premiere versions remain unverified.

## Feedback

Please include your operating system, Premiere version, approximate clip count, and anonymized naming examples. Issues are public. Keep projects, reports, license files and personal information private.

Independent preview. [Pro early access](https://proxy-doctor.onrender.com/#plans) costs $19 USD once. Test the free panel first. Install version 0.4 or newer and copy your 20-character code from Activate Pro into Stripe before paying. Licenses are bound to one Adobe UXP user ID. Do not post your code. Stay on the checkout page until the license downloads, then back up the JSON file and select Activate Pro → Open license file. No payment is needed to test the free edition.

## Premiere proxy troubleshooting guides

- [Premiere won’t relink other proxies automatically](https://proxy-doctor.onrender.com/premiere-relink-others-automatically/)
- [Matching MP4 camera files to MOV proxies](https://proxy-doctor.onrender.com/mp4-to-mov-proxies/)
- [Resolving duplicate filenames by camera and shooting day](https://proxy-doctor.onrender.com/duplicate-proxy-filenames/)
