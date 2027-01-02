import DemoExperience from "../shared/DemoExperience.jsx";
import config from "./perfume.config.js";

export default function PerfumeDemo({ onBack }) {
  return <DemoExperience config={config} onBack={onBack} />;
}
