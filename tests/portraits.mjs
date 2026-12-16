import assert from "node:assert/strict";import {portraitGroups,portraitOptions} from "../scripts/portraits.mjs";assert.equal(portraitGroups.length,23);assert.equal(portraitOptions().length,92);assert.equal(new Set(portraitOptions().map(p=>p.src)).size,92);console.log("Portrait catalog tests passed");

assert.equal(portraitOptions("chimpanzee").length,20);assert.equal(portraitOptions("Human","Tribal Healer").length,4);assert.equal(portraitOptions("Human","Astro-naut Science Officer").length,4);assert.equal(portraitOptions("Gorilla","Tribal Healer").length,0);
