# PhishSpot

PhishSpot is a beginner-friendly cybersecurity awareness project about phishing links and suspicious messages. It was made using HTML, CSS and JavaScript.

## What it includes
- Two fictional sign-in page examples with a button to reveal warning signs.
- An eight-question quiz with answers, explanations and a score.
- A URL checker that looks for 11 basic indicators in the address text.
- Practical safety tips and a link to India's National Cyber Crime Reporting Portal.

## Run the project
1. Download or clone this repository.
2. Extract the folder if it is a ZIP file.
3. Open the `PhishSpot` folder.
4. Double-click `index.html` to open it in a browser.
5. Try the comparison, quiz and URL checker.

No installation, database, server, Kali Linux or Nmap is needed for this version.

## How the URL checker works
The JavaScript uses the browser's `URL` class to separate the host name from the rest of the address. It then checks for selected patterns such as HTTP instead of HTTPS, an IP address, an `@` symbol, unusually long URLs, multiple subdomains, hyphens, look-alike brand spellings, punycode, selected domain endings, known URL shorteners and pressure-related words.

Each matching rule adds one warning indicator. The result is a simple count, not a probability that the website is phishing.

## Important limitations
PhishSpot does not open or visit the submitted website. It does not resolve DNS, inspect page content, check certificates, contact a threat-intelligence service or confirm whether a domain is malicious. A low warning count does not mean a URL is safe. The checker can produce false positives and can miss suspicious links.

The sign-in examples and quiz messages are fictional. Do not enter real passwords, OTPs or personal information.

## Technologies
- HTML5
- CSS3
- JavaScript (no external JavaScript framework)
- Git and GitHub for version control and hosting

## Suggested testing
- Open `index.html` and check that the page loads.
- Reveal and hide the warning signs in Example B.
- Complete the quiz and use Restart.
- Test the sample suspicious and ordinary URLs.
- Try an invalid input such as `hello` and confirm that an error message appears.
- Resize the browser to check the mobile layout.

Record only tests you have actually performed in your report.
