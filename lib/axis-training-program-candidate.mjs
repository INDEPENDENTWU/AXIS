/** Candidate-only pure program intent. No runtime integration, timer, storage or Encounter writer.
 * Keys are semantic slots, NOT canonical AXIS Object IDs. Bind explicitly before launch.
 * completedSlots must come from an independently verified canonical session projection.
 * This module does not verify completion or make historical claims.
 */
function deepFreeze(value){if(value&&typeof value==="object"&&!Object.isFrozen(value)){for(const v of Object.values(value))deepFreeze(v);Object.freeze(value)}return value}
function exactId(x){return typeof x==="string"&&x.trim()===x&&x.length>0&&x.length<=128&&!/[\u0000-\u001f\u007f]/.test(x)}
export function nextProgramSession(program,completedSlots){if(!program||!Array.isArray(program.sessions)||program.sessions.length<1||program.sessions.length>32||!Number.isInteger(program.cycles)||program.cycles<1||program.cycles>99||!Array.isArray(completedSlots))throw Error("invalid program");const total=program.cycles*program.sessions.length;const used=new Set();for(const slot of completedSlots){if(!Number.isInteger(slot)||slot<0||slot>=total)throw Error("invalid completed slot");used.add(slot)}let slot=0;while(used.has(slot))slot++;return slot===total?null:{slot,cycle:Math.floor(slot/program.sessions.length)+1,sessionIndex:slot%program.sessions.length,sessionId:program.sessions[slot%program.sessions.length].id,total}}
export function bindProgramSession(program,slot,bindings,resolve){if(!program||!Array.isArray(program.sessions)||!Number.isInteger(program.cycles)||!Number.isInteger(slot)||slot<0||slot>=program.sessions.length*program.cycles||!bindings||typeof resolve!=="function")throw Error("invalid session binding");const session=program.sessions[slot%program.sessions.length];if(!Array.isArray(session.steps)||session.steps.length<1||session.steps.length>32)throw Error("invalid step count");const seen=new Set();return deepFreeze({programId:program.id,slot,sessionId:session.id,steps:session.steps.map(step=>{if(!exactId(step.id)||seen.has(step.id))throw Error("invalid step id");seen.add(step.id);const objectId=Object.hasOwn(bindings,step.key)?bindings[step.key]:null;if(!exactId(objectId)||resolve(objectId)?.id!==objectId)throw Error("unresolved exact Object for "+step.key);return {...JSON.parse(JSON.stringify(step)),objectId}})})}
export function initialTarget(step,cycle){if(!Number.isInteger(cycle)||cycle<1)throw Error("invalid cycle");const target=JSON.parse(JSON.stringify(step.target));if(cycle===1&&step.stage==="strength"&&Number.isInteger(target.sets))target.sets=Math.min(2,target.sets);return target}
export const POSTURE_CONDITIONING = deepFreeze({
  "schema": "axis.training-program.candidate.v1",
  "id": "posture-conditioning-v1",
  "title": "體態與體能",
  "cycles": 4,
  "sessionBudgetMinutes": [
    90,
    120
  ],
  "sessions": [
    {
      "id": "A",
      "title": "背部・厚度",
      "steps": [
        {
          "key": "treadmill",
          "label": "跑步機熱身",
          "stage": "warmup",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "A-01"
        },
        {
          "key": "chin-tuck",
          "label": "下巴內收",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              15
            ],
            "holdSeconds": 5,
            "restSeconds": 20
          },
          "cue": "平視，頭部水平向後，不仰頭或低頭。",
          "id": "A-02"
        },
        {
          "key": "thoracic-extension",
          "label": "滾筒胸椎伸展",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              8,
              10
            ],
            "restSeconds": 20
          },
          "cue": "托住頭頸，在舒適範圍伸展上背。",
          "id": "A-03"
        },
        {
          "key": "doorway-stretch",
          "label": "門框胸肌伸展",
          "stage": "posture",
          "mode": "hold",
          "target": {
            "sets": 2,
            "seconds": [
              30,
              30
            ],
            "side": "each",
            "restSeconds": 20
          },
          "id": "A-04"
        },
        {
          "key": "wall-angel",
          "label": "靠牆天使",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "cue": "不聳肩、不強迫貼牆、不拱腰。",
          "id": "A-05"
        },
        {
          "key": "band-row",
          "label": "輕量彈力帶划船",
          "stage": "activation",
          "mode": "sets",
          "optional": true,
          "target": {
            "sets": 2,
            "reps": [
              12,
              15
            ],
            "restSeconds": 30
          },
          "id": "A-06"
        },
        {
          "key": "prone-y",
          "label": "俯臥 Y 字抬手",
          "stage": "activation",
          "mode": "sets",
          "optional": true,
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "id": "A-07"
        },
        {
          "key": "row",
          "label": "坐姿划船",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 4,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              10,
              20
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "A-08"
        },
        {
          "key": "chest-row",
          "label": "胸部支撐划船",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              4,
              8
            ],
            "loadBasis": "per-hand",
            "restSeconds": 90
          },
          "id": "A-09"
        },
        {
          "key": "face-pull",
          "label": "繩索面拉",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "trialKg": [
              5,
              10
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "A-10"
        },
        {
          "key": "chest-press",
          "label": "器械胸推",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              10,
              20
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "A-11"
        },
        {
          "key": "treadmill",
          "label": "坡度快走",
          "stage": "cardio",
          "mode": "timed",
          "target": {
            "minutes": 35,
            "effort": "moderate",
            "trialInclinePercent": [
              2,
              4
            ]
          },
          "id": "A-12"
        },
        {
          "key": "cooldown",
          "label": "舒緩伸展",
          "stage": "cooldown",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "A-13"
        }
      ]
    },
    {
      "id": "B",
      "title": "核心・下半身",
      "steps": [
        {
          "key": "treadmill",
          "label": "跑步機熱身",
          "stage": "warmup",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "B-01"
        },
        {
          "key": "chin-tuck",
          "label": "下巴內收",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              15
            ],
            "holdSeconds": 5,
            "restSeconds": 20
          },
          "cue": "平視，頭部水平向後，不仰頭或低頭。",
          "id": "B-02"
        },
        {
          "key": "thoracic-extension",
          "label": "滾筒胸椎伸展",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              8,
              10
            ],
            "restSeconds": 20
          },
          "cue": "托住頭頸，在舒適範圍伸展上背。",
          "id": "B-03"
        },
        {
          "key": "doorway-stretch",
          "label": "門框胸肌伸展",
          "stage": "posture",
          "mode": "hold",
          "target": {
            "sets": 2,
            "seconds": [
              30,
              30
            ],
            "side": "each",
            "restSeconds": 20
          },
          "id": "B-04"
        },
        {
          "key": "wall-angel",
          "label": "靠牆天使",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "cue": "不聳肩、不強迫貼牆、不拱腰。",
          "id": "B-05"
        },
        {
          "key": "leg-press",
          "label": "腿推機",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 4,
            "reps": [
              10,
              12
            ],
            "trialKg": null,
            "loadBasis": "total-or-machine",
            "restSeconds": 120
          },
          "id": "B-06"
        },
        {
          "key": "glute-bridge",
          "label": "臀橋",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "trialKg": [
              0,
              0
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "B-07"
        },
        {
          "key": "dead-bug",
          "label": "死蟲式",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              8,
              10
            ],
            "trialKg": [
              0,
              0
            ],
            "loadBasis": "total-or-machine",
            "side": "each",
            "restSeconds": 60
          },
          "id": "B-08"
        },
        {
          "key": "plank",
          "label": "棒式",
          "stage": "strength",
          "mode": "hold",
          "target": {
            "sets": 3,
            "seconds": [
              20,
              30
            ],
            "trialKg": [
              0,
              0
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "B-09"
        },
        {
          "key": "treadmill",
          "label": "坡度快走",
          "stage": "cardio",
          "mode": "timed",
          "target": {
            "minutes": 35,
            "effort": "moderate",
            "trialInclinePercent": [
              2,
              4
            ]
          },
          "id": "B-10"
        },
        {
          "key": "cooldown",
          "label": "舒緩伸展",
          "stage": "cooldown",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "B-11"
        }
      ]
    },
    {
      "id": "C",
      "title": "肩部",
      "steps": [
        {
          "key": "treadmill",
          "label": "跑步機熱身",
          "stage": "warmup",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "C-01"
        },
        {
          "key": "chin-tuck",
          "label": "下巴內收",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              15
            ],
            "holdSeconds": 5,
            "restSeconds": 20
          },
          "cue": "平視，頭部水平向後，不仰頭或低頭。",
          "id": "C-02"
        },
        {
          "key": "thoracic-extension",
          "label": "滾筒胸椎伸展",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              8,
              10
            ],
            "restSeconds": 20
          },
          "cue": "托住頭頸，在舒適範圍伸展上背。",
          "id": "C-03"
        },
        {
          "key": "doorway-stretch",
          "label": "門框胸肌伸展",
          "stage": "posture",
          "mode": "hold",
          "target": {
            "sets": 2,
            "seconds": [
              30,
              30
            ],
            "side": "each",
            "restSeconds": 20
          },
          "id": "C-04"
        },
        {
          "key": "wall-angel",
          "label": "靠牆天使",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "cue": "不聳肩、不強迫貼牆、不拱腰。",
          "id": "C-05"
        },
        {
          "key": "shoulder-press",
          "label": "器械肩推",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              5,
              10
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "C-06"
        },
        {
          "key": "lateral-raise",
          "label": "啞鈴側平舉",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 4,
            "reps": [
              12,
              15
            ],
            "trialKg": [
              2,
              4
            ],
            "loadBasis": "per-hand",
            "restSeconds": 60
          },
          "id": "C-07"
        },
        {
          "key": "reverse-fly",
          "label": "反向飛鳥",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "trialKg": [
              5,
              10
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "C-08"
        },
        {
          "key": "chest-press",
          "label": "器械胸推",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              10,
              20
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "C-09"
        },
        {
          "key": "treadmill",
          "label": "坡度快走",
          "stage": "cardio",
          "mode": "timed",
          "target": {
            "minutes": 35,
            "effort": "moderate",
            "trialInclinePercent": [
              2,
              4
            ]
          },
          "id": "C-10"
        },
        {
          "key": "cooldown",
          "label": "舒緩伸展",
          "stage": "cooldown",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "C-11"
        }
      ]
    },
    {
      "id": "D",
      "title": "核心・穩定",
      "steps": [
        {
          "key": "treadmill",
          "label": "跑步機熱身",
          "stage": "warmup",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "D-01"
        },
        {
          "key": "chin-tuck",
          "label": "下巴內收",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              15
            ],
            "holdSeconds": 5,
            "restSeconds": 20
          },
          "cue": "平視，頭部水平向後，不仰頭或低頭。",
          "id": "D-02"
        },
        {
          "key": "thoracic-extension",
          "label": "滾筒胸椎伸展",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              8,
              10
            ],
            "restSeconds": 20
          },
          "cue": "托住頭頸，在舒適範圍伸展上背。",
          "id": "D-03"
        },
        {
          "key": "doorway-stretch",
          "label": "門框胸肌伸展",
          "stage": "posture",
          "mode": "hold",
          "target": {
            "sets": 2,
            "seconds": [
              30,
              30
            ],
            "side": "each",
            "restSeconds": 20
          },
          "id": "D-04"
        },
        {
          "key": "wall-angel",
          "label": "靠牆天使",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "cue": "不聳肩、不強迫貼牆、不拱腰。",
          "id": "D-05"
        },
        {
          "key": "goblet-squat",
          "label": "高腳杯深蹲",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              0,
              8
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 120
          },
          "id": "D-06"
        },
        {
          "key": "leg-curl",
          "label": "腿後勾機",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              5,
              15
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "D-07"
        },
        {
          "key": "reverse-crunch",
          "label": "反向捲腹",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              0,
              0
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "D-08"
        },
        {
          "key": "side-plank",
          "label": "側棒式",
          "stage": "strength",
          "mode": "hold",
          "target": {
            "sets": 3,
            "seconds": [
              20,
              30
            ],
            "trialKg": [
              0,
              0
            ],
            "loadBasis": "total-or-machine",
            "side": "each",
            "restSeconds": 60
          },
          "id": "D-09"
        },
        {
          "key": "pallof-press",
          "label": "繩索抗旋轉",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              2.5,
              5
            ],
            "loadBasis": "total-or-machine",
            "side": "each",
            "restSeconds": 60
          },
          "id": "D-10"
        },
        {
          "key": "treadmill",
          "label": "坡度快走",
          "stage": "cardio",
          "mode": "timed",
          "target": {
            "minutes": 35,
            "effort": "moderate",
            "trialInclinePercent": [
              2,
              4
            ]
          },
          "id": "D-11"
        },
        {
          "key": "cooldown",
          "label": "舒緩伸展",
          "stage": "cooldown",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "D-12"
        }
      ]
    },
    {
      "id": "E",
      "title": "背部・寬度",
      "steps": [
        {
          "key": "treadmill",
          "label": "跑步機熱身",
          "stage": "warmup",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "E-01"
        },
        {
          "key": "chin-tuck",
          "label": "下巴內收",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              15
            ],
            "holdSeconds": 5,
            "restSeconds": 20
          },
          "cue": "平視，頭部水平向後，不仰頭或低頭。",
          "id": "E-02"
        },
        {
          "key": "thoracic-extension",
          "label": "滾筒胸椎伸展",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              8,
              10
            ],
            "restSeconds": 20
          },
          "cue": "托住頭頸，在舒適範圍伸展上背。",
          "id": "E-03"
        },
        {
          "key": "doorway-stretch",
          "label": "門框胸肌伸展",
          "stage": "posture",
          "mode": "hold",
          "target": {
            "sets": 2,
            "seconds": [
              30,
              30
            ],
            "side": "each",
            "restSeconds": 20
          },
          "id": "E-04"
        },
        {
          "key": "wall-angel",
          "label": "靠牆天使",
          "stage": "posture",
          "mode": "sets",
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "cue": "不聳肩、不強迫貼牆、不拱腰。",
          "id": "E-05"
        },
        {
          "key": "band-row",
          "label": "輕量彈力帶划船",
          "stage": "activation",
          "mode": "sets",
          "optional": true,
          "target": {
            "sets": 2,
            "reps": [
              12,
              15
            ],
            "restSeconds": 30
          },
          "id": "E-06"
        },
        {
          "key": "prone-y",
          "label": "俯臥 Y 字抬手",
          "stage": "activation",
          "mode": "sets",
          "optional": true,
          "target": {
            "sets": 2,
            "reps": [
              10,
              12
            ],
            "restSeconds": 30
          },
          "id": "E-07"
        },
        {
          "key": "lat-pulldown",
          "label": "滑輪下拉",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 4,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              15,
              25
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "E-08"
        },
        {
          "key": "row",
          "label": "坐姿划船",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "trialKg": [
              10,
              20
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 90
          },
          "id": "E-09"
        },
        {
          "key": "straight-arm-pulldown",
          "label": "直臂下拉",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "trialKg": [
              5,
              10
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "E-10"
        },
        {
          "key": "face-pull",
          "label": "繩索面拉",
          "stage": "strength",
          "mode": "sets",
          "target": {
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "trialKg": [
              5,
              10
            ],
            "loadBasis": "total-or-machine",
            "restSeconds": 60
          },
          "id": "E-11"
        },
        {
          "key": "treadmill",
          "label": "坡度快走",
          "stage": "cardio",
          "mode": "timed",
          "target": {
            "minutes": 35,
            "effort": "moderate",
            "trialInclinePercent": [
              2,
              4
            ]
          },
          "id": "E-12"
        },
        {
          "key": "cooldown",
          "label": "舒緩伸展",
          "stage": "cooldown",
          "mode": "timed",
          "target": {
            "minutes": 5,
            "effort": "easy"
          },
          "id": "E-13"
        }
      ]
    }
  ]
});

// Per-session prospective overrides: preserve mode, side, identity, optionality and target units.
// An empty field restores the prescribed range; no automatic load increase.
export function programEditableFields(step,cycle){
 const t=initialTarget(step,cycle),fields=[];
 const field=(key,min,max,stepSize=1)=>({key,min,max,step:stepSize});
 if(step.mode==='timed')return [field('minutes',1,90)];
 const maxSets=step.stage==='strength'?(cycle===1?t.sets:6):t.sets;
 fields.push(field('sets',1,maxSets));
 if(t.reps)fields.push(field('reps',1,step.stage==='strength'?30:t.reps[1]));
 if(t.seconds)fields.push(field('seconds',1,step.stage==='strength'?120:t.seconds[1]));
 if(t.holdSeconds)fields.push(field('holdSeconds',1,t.holdSeconds));
 if(Number.isInteger(t.restSeconds))fields.push(field('restSeconds',0,300));
 if(step.mode==='sets'&&Object.hasOwn(t,'trialKg')&&t.loadBasis&&!(t.trialKg&&t.trialKg[1]===0))fields.push(field('trialKg',0,1000,.1));
 return fields;
}
export function programEditedTarget(step,cycle,override={}){
 const t=initialTarget(step,cycle),fields=programEditableFields(step,cycle);
 if(!override||typeof override!=='object'||Array.isArray(override))throw Error('invalid target override');
 for(const [key,value] of Object.entries(override)){
  const field=fields.find(f=>f.key===key);
  if(!field||typeof value!=='number'||!Number.isFinite(value)||value<field.min||value>field.max||Math.abs(value/field.step-Math.round(value/field.step))>1e-7)throw Error('invalid program field '+key);
  t[key]=['reps','seconds','trialKg'].includes(key)?[value,value]:value;
 }
 return t;
}
