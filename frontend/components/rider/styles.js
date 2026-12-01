import ui from "@/app/ui.module.css";
import own from "@/app/rider/rider.module.css";

// The rider pages use the shared interface classes plus a few of their own. Where both files
// define a name, both classes apply.
const styles = { ...ui };
for (const [name, value] of Object.entries(own)) {
  styles[name] = ui[name] ? `${ui[name]} ${value}` : value;
}

export default styles;
