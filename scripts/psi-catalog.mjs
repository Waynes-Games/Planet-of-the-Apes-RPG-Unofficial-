// Mechanical reference entries; variable difficulties and faction eligibility require Lawgiver confirmation.
export const psiCatalog=[
["Detect Mind","div",5,true,"100","All; Quick, Basic to track; DN5/10/15/20 by distance; target MAN roll plus Psyche may increase DN"],
["Detect Motive","div",5,false,"100","Fellowship / Crimson; Quick; add DIV to Evaluate or Instinct"],
["Illusionary Phantasm","div man",10,true,"101","All; Basic; Investigate DN20; heading specifies DIV + MAN but difficulty lists MAN only; Lawgiver resolves discrepancy"],
["Psychic Bolts","man",5,false,"103","Underdweller / Green Keepers; Basic; DN5 + highest SRP; damage MAN code +10; protection applies"],
["Traumatic Hypnosis","man",15,false,"103","Fellowship / Yarrow; Basic; DN15 + Psyche; Grit DN30 to end"],
["Total Empathy","div",5,false,"100","Fellowship / Teal; Quick; DN5 or 10 by distance"],
["Thought Projection","div",10,false,"100","Fellowship / Cobalt; Basic; range depends on DIV"],
["Enhance Growth","tra",5,false,"100","Underdweller; Slow; DN5/10/15 by flora"],
["Mind Inedia","tra",5,true,"100","Underdweller; Basic; DN5/10/15 by environment; maximum 24 hours"],
["Psychic Puppeteer","div man",15,true,"101","Fellowship / Yarrow; Basic; DIV15, MAN target Psyche +20; opposed Grit vs Command"],
["Telepathy","div man",0,true,"101","All; Basic; separate distance and familiarity DNs; unwilling target requires WIL vs Psyche"],
["Mind Transport","div tra",15,false,"102","Underdweller / Green Keepers; Basic; variable number and distance; fatigue every attempt"],
["Illusionary Reality","div tra",10,true,"102","All; Basic; DN10 or 20; Investigate DN20"],
["Visualize Thoughts","div tra",5,true,"102","Fellowship / Violet; Basic; unwilling target DN15 + Psyche"],
["Illusionary Sonic Deterrent","man",0,true,"103","All; Basic; target Psyche; Grit DN20"],
["Illusionary Visual Deterrent","man",5,true,"103","All; Basic; target Psyche +5; Grit DN25"]
].map(([name,psiRequired,psiBaseDN,psiMaintainable,page,notes])=>({name,type:"psiPower",system:{psiRequired,psiBaseDN,psiMaintainable,notes:"Core Rulebook p. "+page+". "+notes+". Set actual DN and faction eligibility before rolling."}}));
