import DemoExperience from "../shared/DemoExperience.jsx";
import config from "./coffee.config.js";

export default function CoffeeDemo({ onBack }) {
  return <DemoExperience config={config} onBack={onBack} />;
}
