import DemoExperience from "../shared/DemoExperience.jsx";
import config from "./technology.config.js";

export default function TechnologyDemo({ onBack }) {
  return <DemoExperience config={config} onBack={onBack} />;
}
