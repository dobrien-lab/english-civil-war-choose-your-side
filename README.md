# The English Civil War — Choose Your Side

A self-contained sorting activity for ninth-grade World History CPE. Students sort 14 beliefs into the Roundhead and Cavalier camps, check their answers, and correct any misplaced beliefs before saving their results for Schoology.

## Run locally

Unzip the project and open `index.html` in a browser. To test progress saving under the same conditions as a hosted site, serve the folder over HTTP. From a terminal inside `english-civil-war`, run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/` and use a sample name and class color. Drag a card, select a card and choose a destination, or use Tab to reach a card and Enter or Space to select it. With the destination controls open, use Tab or Shift-Tab to choose a destination and Enter or Space to place the card. Escape cancels the selection. To test corrections, place one statement in the wrong camp and check your work, then correct it and check again. The first score should stay the same.

## Save and submit

On the Mission Complete screen, choose **Save Results as PDF**. In the print dialog, choose **Save as PDF**. On iPhone or iPad, use the print preview’s Share menu and choose **Save to Files**. Name the PDF `English_Civil_War_LastName_FirstName.pdf` and upload it to the Schoology assignment.

## Deploy to GitHub Pages

Place the contents of `english-civil-war` at the root of a repository branch or in its `docs` folder. In the repository’s **Settings → Pages**, choose **Deploy from a branch**, then select the matching branch and folder. After GitHub provides the URL, open it and verify that both portraits load, sorting works, and results still print. Keep the case of `assets/Cavalier.png` and `assets/Roundhead.png` unchanged.

## Student data and scoring

The activity is static HTML, CSS, JavaScript, and two local PNGs. There are no accounts or analytics. The student name, class color, date, placements, and scores are stored in the current browser when local storage is available. Start Over clears that session after confirmation. On shared devices, students should save their PDF and then use Start Over. Scores are appropriate for formative practice. Students with access to browser developer tools can inspect the answer data or change local scores.

## Build verification

Compared the 14 statements and their assignments with the specification and verified the two PNGs byte for byte. Tested required fields, mouse dragging, keyboard play, select-and-place at 390 px, returning cards to the unsorted pile, scoring after correction and refresh, completion, and reset confirmation. Rendered and visually inspected a single-page grayscale US Letter PDF from the browser print stylesheet. The native iPhone and iPad print-to-Files workflow still needs an on-device check.

## Teacher references

- [The Petition of Right and Parliament’s role in approving taxation](https://www.parliament.uk/about/living-heritage/evolutionofparliament/2015-parliament-in-the-making/get-involved1/2015-banners-exhibition/maria-amidu/1628-petition-of-right-gallery/)
- [Charles I’s Personal Rule, taxation, and worship](https://www.parliament.uk/about/living-heritage/evolutionofparliament/parliamentaryauthority/civilwar/overview/personal-rule/)
- [Oliver Cromwell and the New Model Army](https://www.nam.ac.uk/explore/oliver-cromwell-lord-protector)
- [“Scurvy knave” in Romeo and Juliet, Act 2, Scene 4](https://www.folger.edu/explore/shakespeares-works/romeo-and-juliet/read/2/4/)
