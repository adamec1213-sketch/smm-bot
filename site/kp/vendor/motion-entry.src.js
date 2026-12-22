import { animateValue } from "motion-dom";
import { easeOut } from "motion-utils";
window.RSKMotion = { run(o){ return animateValue({keyframes:[0,1],duration:o.ms,ease:easeOut,onUpdate:o.onUpdate,onComplete:o.onComplete}); } };
