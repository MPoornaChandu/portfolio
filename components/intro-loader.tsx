import { ChromeText } from "@/components/chrome-text";
import { Monogram } from "@/components/monogram";

const name = "POORNA CHANDU";

export function IntroLoader() {
  return (
    <div className="intro">
      <div className="intro-curtain intro-curtain--top" aria-hidden="true" />
      <div className="intro-curtain intro-curtain--bottom" aria-hidden="true" />
      <div className="intro-content" aria-hidden="true">
        <div className="intro-seed">
          <div className="intro-glow" />
          <div className="intro-dot" />
        </div>
        <Monogram className="intro-monogram" />
        <div className="intro-name">
          {Array.from(name, (letter, index) => letter === " " ? (
            <span key={index} className="intro-space" />
          ) : (
            <span key={index} className="intro-letter-mask">
              <ChromeText className="intro-letter" style={{ animationDelay: `${544 + index * 27}ms` }}>{letter}</ChromeText>
            </span>
          ))}
        </div>
        <span className="intro-counter font-mono" />
      </div>
      <button type="button" className="skip-link intro-skip" data-intro-skip>Skip intro</button>
    </div>
  );
}
