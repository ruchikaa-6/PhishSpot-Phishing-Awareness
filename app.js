// PhishSpot: small browser-only awareness project.
// The checker looks at the text of a URL. It does not open the website.

const revealBtn = document.getElementById("revealBtn");
const redFlags = document.getElementById("redFlags");
revealBtn.addEventListener("click", () => {
  const isHidden = redFlags.hidden;
  redFlags.hidden = !isHidden;
  revealBtn.textContent = isHidden ? "Hide warning signs" : "Reveal the warning signs";
});

const questions = [
  {q:"You receive a message saying your bank account will close in 10 minutes. It includes a login link. What should you do?",a:["Open the link quickly","Use the bank's official app or website to verify"],correct:1,why:"Urgent threats are commonly used to make people act without checking. Verify through a separate trusted route."},
  {q:"A caller asks you to read out the OTP sent to your phone. Is this safe?",a:["Yes, if they know my name","No, I should never share an OTP"],correct:1,why:"An OTP is meant for you to complete an action. Do not disclose it to callers or messages."},
  {q:"Which address deserves closer checking?",a:["https://www.examplebank.com","http://examplebank-login-security.example"],correct:1,why:"The second address uses an unfamiliar domain and extra words that could be used to imitate a trusted service."},
  {q:"A delivery message asks you to pay a small fee through an unexpected link. What is the safer step?",a:["Check the order in the official delivery app","Pay immediately because the amount is small"],correct:0,why:"A small payment request can still be a way to collect card or account details. Check the order independently."},
  {q:"A website has a padlock symbol. Does that prove the website is genuine?",a:["Yes, always","No, it only indicates an encrypted connection"],correct:1,why:"HTTPS protects the connection, but a phishing website can also use HTTPS. Check the domain and context."},
  {q:"You notice a spelling change in a familiar brand name in a URL. What might this indicate?",a:["A possible look-alike domain","The official site has a new design"],correct:0,why:"Attackers sometimes register domains with small spelling changes to mislead visitors."},
  {q:"A job offer promises a high salary but asks you to pay a registration fee through a link. What should you do?",a:["Pay to secure the offer","Verify the company and do not pay based only on the message"],correct:1,why:"Unexpected fees and pressure around job offers are warning signs. Verify using the company's official contact details."},
  {q:"What is the best way to open an account's website when you receive an unexpected message?",a:["Click the message link","Type the known address or use the official app"],correct:1,why:"Going directly to a known official address avoids relying on a link that may have been sent by an attacker."}
];
let questionIndex = 0, score = 0, answered = false;
const questionText = document.getElementById("questionText");
const answerButtons = document.getElementById("answerButtons");
const feedback = document.getElementById("quizFeedback");
const nextButton = document.getElementById("nextQuestion");
function showQuestion(){
  answered = false;
  const item = questions[questionIndex];
  document.getElementById("questionCount").textContent = `Question ${questionIndex+1} of ${questions.length}`;
  document.getElementById("scoreLabel").textContent = `Score: ${score}`;
  document.getElementById("progressFill").style.width = `${((questionIndex+1)/questions.length)*100}%`;
  questionText.textContent = item.q;
  answerButtons.innerHTML = "";
  feedback.textContent = "";
  item.a.forEach((answer,index)=>{
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.textContent = answer;
    button.addEventListener("click",()=>chooseAnswer(index));
    answerButtons.appendChild(button);
  });
  nextButton.disabled = true;
  nextButton.textContent = questionIndex === questions.length-1 ? "See result →" : "Next question →";
}
function chooseAnswer(choice){
  if(answered) return;
  answered = true;
  const item = questions[questionIndex];
  const buttons = [...answerButtons.querySelectorAll("button")];
  buttons.forEach((button,index)=>{
    button.disabled = true;
    if(index === item.correct) button.classList.add("correct");
    else if(index === choice) button.classList.add("wrong");
  });
  if(choice === item.correct) score++;
  feedback.textContent = `${choice === item.correct ? "Correct." : "Not quite."} ${item.why}`;
  document.getElementById("scoreLabel").textContent = `Score: ${score}`;
  nextButton.disabled = false;
}
nextButton.addEventListener("click",()=>{
  if(!answered) return;
  if(questionIndex < questions.length-1){questionIndex++;showQuestion();}
  else{
    questionText.textContent = `You scored ${score} out of ${questions.length}.`;
    answerButtons.innerHTML = "";
    feedback.textContent = score >= 6 ? "Good work. Keep checking links carefully and remember that no single clue proves a message is safe." : "Good attempt. Review the explanations and try the quiz again to practise the warning signs.";
    document.getElementById("questionCount").textContent = "Quiz completed";
    document.getElementById("progressFill").style.width = "100%";
    nextButton.disabled = true;
  }
});
document.getElementById("restartQuiz").addEventListener("click",()=>{questionIndex=0;score=0;showQuestion();});
showQuestion();

function analyseUrl(raw){
  let parsed;
  try { parsed = new URL(raw.trim()); }
  catch { return {error:"Enter a complete URL, including https:// or http://."}; }
  if(!["http:","https:"].includes(parsed.protocol)) return {error:"Only HTTP and HTTPS web addresses can be checked."};
  const host = parsed.hostname.toLowerCase();
  const checks = [];
  const add = (label, flagged, detail) => checks.push({label,flagged,detail});
  add("Uses HTTPS", parsed.protocol !== "https:", parsed.protocol === "https:" ? "The address uses HTTPS. This does not prove the site is genuine." : "The address does not use HTTPS.");
  add("Uses an IP address", /^\d{1,3}(\.\d{1,3}){3}$/.test(host), "A raw IP address can be legitimate, but is worth checking in an unexpected link.");
  add("Contains an @ symbol", raw.includes("@"), "An @ symbol can make a URL confusing because text before it may not be the actual host.");
  add("Many subdomains", host.split(".").length > 3, "Several subdomains can make the important part of a domain harder to notice.");
  add("Unusually long URL", raw.length > 90, "Long addresses can hide extra paths or tracking details.");
  add("Hyphenated host", (host.match(/-/g)||[]).length >= 2, "Multiple hyphens in a domain can be used in imitation-style addresses.");
  const lookalikes = ["paypa1","faceb00k","g00gle","amaz0n","micr0soft"];
  add("Possible brand look-alike", lookalikes.some(word=>host.includes(word)), "Some characters in the host resemble common brand names.");
  add("Punycode in domain", host.includes("xn--"), "Punycode can represent international characters. Check unfamiliar domains carefully.");
  const cautionTlds = [".zip",".click",".top",".work",".country"];
  add("Caution-listed domain ending", cautionTlds.some(tld=>host.endsWith(tld)), "Some domain endings are used in abuse, but the ending alone does not prove a site is malicious.");
  add("URL shortener", ["bit.ly","tinyurl.com","t.co","shorturl.at"].some(s=>host===s||host.endsWith("."+s)), "Short links hide the final destination until expanded.");
  add("Contains pressure-related words", /(verify|secure|update|login|urgent|confirm|account)/i.test(raw), "Words like login, verify or urgent may appear in legitimate URLs too; consider the full context.");
  return {host,checks};
}
document.getElementById("checkUrl").addEventListener("click",()=>{
  const raw = document.getElementById("urlInput").value;
  const result = analyseUrl(raw);
  const target = document.getElementById("urlResult");
  if(result.error){target.innerHTML = `<p class="result-explain">${result.error}</p>`;return;}
  const flagged = result.checks.filter(c=>c.flagged).length;
  const level = flagged <= 1 ? "low" : flagged <= 3 ? "medium" : "high";
  const label = level === "low" ? "Few indicators found" : level === "medium" ? "Some warning signs" : "Several warning signs";
  target.innerHTML = `<div class="result-head"><h3>${escapeHtml(result.host)}</h3><span class="risk-pill ${level}">${label}</span></div><p class="result-explain">${flagged} of ${result.checks.length} checks raised a warning. This is a simple indicator count, not a phishing probability or a safety verdict.</p><ul class="check-list">${result.checks.map(c=>`<li class="${c.flagged?"":"pass"}"><b>${c.flagged?"Review":"No flag"}:</b> ${escapeHtml(c.label)}<br>${escapeHtml(c.detail)}</li>`).join("")}</ul>`;
});
function escapeHtml(value){return value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
document.querySelectorAll(".sample-url").forEach(button=>button.addEventListener("click",()=>{
  document.getElementById("urlInput").value = button.dataset.url;
  document.getElementById("checkUrl").click();
}));
document.getElementById("urlInput").addEventListener("keydown",event=>{if(event.key==="Enter")document.getElementById("checkUrl").click();});
