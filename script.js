/* Napolitan — 심리괴담 텍스트게임
   - sanity 기반 분기
   - 텍스트 손상, 화면 플리커, 선택 변형 등으로 심리적 공포 연출
   - 주의: 비그래픽 자해/자살 암시 가능 (비구체적)
*/

/* ----------------- Scenes -----------------
 Each scene:
  id: { chapter, text, portrait, choices: [ { text, sub?, next, effect?, condition? } ] }
 Effects can modify state: sanity (-/+) , memory (+/-), flags, inventory.
*/ 

const SCENES = {
    start: {
      chapter: "Message",
      text: "네모난 파일이 도착했다.\n파일명: NAPOLITAN_001\n보낸 사람: 알 수 없음\n열어볼까?",
      portrait: "▦",
      choices: [
        { text: "열어본다", next: "playClip", effect: s => { s.memory += 1; s.sanity -= 4; } },
        { text: "무시하고 삭제한다", sub: "안전한 선택", next: "deleteFile", effect: s => { s.sanity += 2; } },
        { text: "복사해 둔다 — 나중에", sub: "중립", next: "keepFile", effect: s => { s.flags.savedFile = true; } }
      ]
    },
  
    deleteFile: {
      chapter: "Quiet",
      text: "파일을 삭제했다. 그러나 화면 구석에 누군가 쓴 작은 글씨가 남아있다.\n'기억해' 라고만 적혀 있다.",
      portrait: "…",
      choices: [
        { text: "다시 컴퓨터 로그를 뒤져본다", next: "searchLogs", effect: s => { s.memory += 1; s.sanity -= 2; } },
        { text: "아무 것도 하지 않고 잠든다", next: "sleepIgnore", effect: s => { s.sanity -= 6; } }
      ]
    },
  
    keepFile: {
      chapter: "Saved",
      text: "파일을 복사해 두자 묘하게 안심이 든다. 그러나 밤이 되면 당신은 그 파일을 재생한 사실을 기억하지 못한다.",
      portrait: "▣",
      choices: [
        { text: "파일을 재생한다", next: "playClip", effect: s => { s.memory += 1; s.sanity -= 5; } },
        { text: "역시 불안해서 삭제한다", next: "deleteFile", effect: s => { s.sanity += 1; } }
      ]
    },
  
    playClip: {
      chapter: "Clip",
      text: "흐릿한 저음, 그리고 낮은 텍스트 노래가 섞인다. 끝에 짧은 문장이 들린다 — '너는 이미 알고 있다.'\n귀에 맴도는 그 말, 당신의 기억과 자꾸 맞지 않는다.",
      portrait: "♪",
      choices: [
        { text: "녹음의 끝을 반복해서 듣는다", next: "loopListen", effect: s => { s.sanity -= 6; s.memory += 2; } },
        { text: "녹음을 분석한다 (파일 메타데이터 확인)", next: "inspectMeta", effect: s => { s.sanity -= 2; s.flags.checkedMeta = true; } },
        { text: "녹음을 삭제한다", next: "deleteClip", effect: s => { s.sanity += 1; } }
      ]
    },
  
    loopListen: {
      chapter: "Obsess",
      text: "같은 문장을 반복해서 들을수록 머릿속에 다른 기억들이 스며든다. 방 안의 거울 속에서 누군가가 뒤에 서 있다는 듯한 인상.\n무언가가 '기억'을 다시 정렬하려 드는 기분이다.",
      portrait: "↺",
      choices: [
        { text: "거울을 확인한다", next: "mirror", effect: s => { s.sanity -= 7; s.memory += 1; } },
        { text: "창문을 틀어막고 소리의 출처를 찾는다", next: "traceSource", effect: s => { s.sanity -= 4; } }
      ]
    },
  
    inspectMeta: {
      chapter: "Metadata",
      text: "파일 메타에는 익숙한 이름이 적혀 있다 — 당신의 이름의 약자와 같아 보인다. 날짜는 '없음'.\n어쩐지 당신의 기억 중 몇 줄이 불확실해진다.",
      portrait: "⌁",
      choices: [
        { text: "자신의 과거를 더듬는다", next: "retrace", effect: s => { s.memory += 2; s.sanity -= 3; } },
        { text: "누군가의 장난이라 생각하고 무시한다", next: "dismiss", effect: s => { s.sanity -= 2; } }
      ]
    },
  
    deleteClip: {
      chapter: "Erasure",
      text: "녹음을 삭제했다. 안도감이 잠깐 스쳐갔지만, 밤에 꿈에서 한 구절이 또 들린다. '기억해' 라고.",
      portrait: "✕",
      choices: [
        { text: "꿈 내용을 적는다", next: "writeDream", effect: s => { s.memory += 1; s.sanity -= 1; } },
        { text: "깊은 잠을 청한다", next: "sleepIgnore", effect: s => { s.sanity -= 6; } }
      ]
    },
  
    mirror: {
      chapter: "Reflection",
      text: "거울 앞에서 당신은 자신을 본다. 그런데 당신의 눈에 기억이라고 적힌 작은 금색 선들이 보인다. 순간적으로 한 장면이 떠오른다 — 누군가가 당신의 손을 잡고 '다시 시작해' 라고 속삭인다.",
      portrait: "◈",
      choices: [
        { text: "그 기억을 붙잡는다", next: "clingMemory", effect: s => { s.memory += 2; s.sanity -= 5; } },
        { text: "기억이 잘못되었다고 스스로 설득한다", next: "dismiss", effect: s => { s.sanity -= 3; } }
      ]
    },
  
    traceSource: {
      chapter: "Trace",
      text: "소리의 주파수를 역추적하면, 모종의 주소와 낡은 건물 번호가 나온다. 거기에는 중복된 사진들이 붙어 있다 — 당신과 닮은 얼굴들.",
      portrait: "⤴",
      choices: [
        { text: "그 건물로 간다", next: "visitBuilding", effect: s => { s.sanity -= 6; s.memory += 1; } },
        { text: "당장 경찰에 신고한다", next: "callPoliceFromTrace", effect: s => { s.sanity += 1; s.flags.calledPolice = true; } }
      ]
    },
  
    retrace: {
      chapter: "Past",
      text: "어린 시절의 사진 몇 장이 떠오른다. 어느 사진 속에 당신은 눈을 감고 있다 — 배경에는 같은 문장이 적힌 보드가 보인다. '너는 이미 알고 있다.'",
      portrait: "📷",
      choices: [
        { text: "집안을 뒤져 그 보드를 찾아본다", next: "searchHome", effect: s => { s.memory += 1; s.sanity -= 4; } },
        { text: "사진을 불태운다", next: "burnPhotos", effect: s => { s.sanity += 2; s.memory -= 2; } }
      ]
    },
  
    dismiss: {
      chapter: "Denial",
      text: "무시하려 해도 곧 사소한 틈에서 그 문장들이 속삭인다. 친구에게 말해봐도 그들은 '네가 오늘 이상해 보인다'고 한다. 자신이 흔들린다.",
      portrait: "—",
      choices: [
        { text: "친구의 말을 믿는다", next: "talkFriend", effect: s => { s.sanity += 1; } },
        { text: "자신이 틀렸다고 계속 확신한다", next: "isolate", effect: s => { s.sanity -= 3; } }
      ]
    },
  
    writeDream: {
      chapter: "Notebook",
      text: "꿈에서 들은 문장을 적자, 글자가 스스로 번졌다. 한 단어가 추가된다 — '다시'.\n당신의 기억들은 왜 반복되는가?",
      portrait: "✎",
      choices: [
        { text: "더 적는다", next: "deepWrite", effect: s => { s.memory += 2; s.sanity -= 2; } },
        { text: "다시 읽고 찢어버린다", next: "burnNotes", effect: s => { s.sanity += 1; s.memory -= 1; } }
      ]
    },
  
    talkFriend: {
      chapter: "Confide",
      text: "친구는 당신 편이지만, 당신의 말 속에 있는 공백을 메울 수는 없었다. 밤이 되면 친구의 이름이 꿈에서 불확실하게 바뀐다.",
      portrait: "☍",
      choices: [
        { text: "친구를 믿고 도와달라 부탁한다", next: "bringFriend", effect: s => { s.sanity += 1; s.memory += 1; } },
        { text: "친구를 피한다", next: "isolate", effect: s => { s.sanity -= 4; } }
      ]
    },
  
    isolate: {
      chapter: "Alone",
      text: "점점 고립된다. 거울 속의 당신과 눈이 마주치면, 서로가 서로를 모른다.\n정신은 더 얇아진다.",
      portrait: "░",
      choices: [
        { text: "모든 기록을 불태운다 (기억을 지우려 함)", next: "burnEverything", effect: s => { s.memory = Math.max(0, s.memory - 3); s.sanity -= 6; } },
        { text: "마지막 단서(건물)로 간다", next: "visitBuilding", effect: s => { s.sanity -= 5; } }
      ]
    },
  
    visitBuilding: {
      chapter: "Building",
      text: "낡은 건물은 오래된 실험실 같았다. 벽에는 수많은 얼굴과 날짜들이 붙어 있다. 당신의 사진도, 그리고 여러 '너'라 표기된 기록들...",
      portrait: "⌂",
      choices: [
        { text: "기록을 훑어본다", next: "readRecords", effect: s => { s.memory += 2; s.sanity -= 6; } },
        { text: "현장에서 도망친다", next: "runFromBuilding", effect: s => { s.sanity -= 3; } }
      ]
    },
  
    readRecords: {
      chapter: "Records",
      text: "기록에는 같은 문장이 반복되어 있다: '다시, 너는 시작된다.' 그리고 날짜마다 '편집' 표시가 있다. 당신의 생이 실험 단위로 재생된 듯한 암시.",
      portrait: "✳",
      choices: [
        { text: "기록을 가져온다", next: "takeRecord", effect: s => { s.memory += 2; s.flags.tookRecord = true; s.sanity -= 2; } },
        { text: "문서를 찢고 불을 붙인다", next: "burnEverything", effect: s => { s.sanity -= 8; s.memory -= 2; } }
      ]
    },
  
    takeRecord: {
      chapter: "Carry",
      text: "자료를 들고 나오자 현실이 더 무너진다. 거리의 표지판들이 당신의 이름을 반복한다. 사람들은 당신을 모른 척한다.",
      portrait: "⤵",
      choices: [
        { text: "집으로 돌아가 기록을 대조한다", next: "compareAtHome", effect: s => { s.memory += 1; } },
        { text: "도시 외곽으로 도망친다", next: "escape", effect: s => { s.sanity -= 5; } }
      ]
    },
  
    compareAtHome: {
      chapter: "Compare",
      text: "기록을 펼치면 마지막 줄에 당신이 직접 쓴 것 같은 문장이 있다 — '다시 시작하기 전에는 모두 지워야 한다.'\n당신의 손에는 기름 냄새가 배어 있다.",
      portrait: "✎",
      choices: [
        { text: "기억을 복원하려 시도한다", next: "restoreMemory", effect: s => { s.memory += 3; s.sanity -= 6; } },
        { text: "자신이 한 일이라 믿기 어렵다", next: "denyEverything", effect: s => { s.sanity -= 2; } }
      ]
    },
  
    restoreMemory: {
      chapter: "Restore",
      text: "기억을 복원하는 과정에서 당신은 한 장면을 본다: 자신과 같은 얼굴들이 모두 기계 같은 장치에 연결되어 있다. 그리고 누군가 말한다 — '다시 시작한다.'",
      portrait: "⚙",
      choices: [
        { text: "기록을 불태우고 모든 것을 잊어버리려 한다", next: "burnEverything", effect: s => { s.memory = 0; s.sanity -= 10; } },
        { text: "녹화 장비를 찾아 증거를 남긴다", next: "evidence", effect: s => { s.sanity -= 4; s.flags.tookEvidence = true; } }
      ]
    },
  
    evidence: {
      chapter: "Proof",
      text: "증거를 공개하면 누군가는 당신을 '환각'이라 부를 것이다. 그러나 문서에는 날짜와 로트 번호가 있고, 당신의 서명이 찍혀 있다.",
      portrait: "⚖",
      choices: [
        { text: "인터넷에 공개한다", next: "postOnline", effect: s => { s.sanity -= 2; s.flags.published = true; } },
        { text: "증거를 숨긴다 — 안전을 택한다", next: "hideEvidence", effect: s => { s.sanity -= 1; } }
      ]
    },
  
    postOnline: {
      chapter: "Expose",
      text: "게시 후, 댓글에는 당신을 향한 조롱과 동정이 섞여 있다. 그리고 몇 시간 뒤, 당신의 타임라인에 같은 문장이 올라온다 — '다시, 시작한다.'",
      portrait: "⌁",
      choices: [
        { text: "도망가다 지친다 — 침대에 누운다", next: "bed", effect: s => { s.sanity -= 8; } },
        { text: "모든 것을 불태워 버리겠다고 결심", next: "burnEverything", effect: s => { s.sanity -= 6; } }
      ]
    },
  
    hideEvidence: {
      chapter: "Hidden",
      text: "증거를 숨긴 채로도 불안은 사라지지 않는다. 밤마다 누군가가 들려준다는 느낌 — '다시'라는 음절이 파편처럼 박힌다.",
      portrait: "▰",
      choices: [
        { text: "숨은 장소를 다시 확인한다", next: "revealHidden", effect: s => { s.sanity -= 3; } },
        { text: "더 이상 싸우기 싫다", next: "bed", effect: s => { s.sanity -= 10; } }
      ]
    },
  
    bed: {
      chapter: "Collapse",
      text: "당신은 침대에 쓰러진다. 꿈과 현실이 섞이고, 누가 깨워줄지 알 수 없다. 마지막으로 화면에 문장이 깜박인다 — '너는 이미 알고 있다.'",
      portrait: "—",
      choices: [
        { text: "눈을 감는다", next: "END_loop", effect: s => { s.sanity = 0; } },
        { text: "마지막으로 밖으로 나간다", next: "END_escape", effect: s => { s.sanity = 1; } }
      ]
    },
  
    burnEverything: {
      chapter: "Burn",
      text: "종이와 사진, 기록들을 태운다. 불길 속에서 무언가가 사라지는 기분이 든다. 하지만 불씨가 꺼진 후에도 작은 종잇조각에 그 문장이 남아있다.",
      portrait: "🔥",
      choices: [
        { text: "남은 조각을 더 태운다", next: "burnEverything", effect: s => { s.sanity -= 2; } },
        { text: "남은 조각을 숨긴다", next: "hideEvidence", effect: s => { s.sanity -= 1; } }
      ]
    },
  
    runFromBuilding: {
      chapter: "Flee",
      text: "도망쳤지만 도시의 모든 소음이 당신을 쫓는다. 거리 이름들이, 광고판 문구가 당신의 이름으로 바뀌는 환각이 온다.",
      portrait: "⇢",
      choices: [
        { text: "차를 빌려 떠난다", next: "escape", effect: s => { s.sanity -= 6; } },
        { text: "모든 걸 멈추고 자백한다", next: "surrender", effect: s => { s.sanity -= 2; } }
      ]
    },
  
    escape: {
      chapter: "Escape",
      text: "도시를 떠나려고 하나, 기억은 당신을 따라온다. 창백해진 사진 속 당신의 눈이 따라오는 것 같다.",
      portrait: "✦",
      choices: [
        { text: "완전히 이름을 바꾸고 떠난다", next: "END_vanish", effect: s => { s.sanity = 5; } },
        { text: "증거를 가지고 경찰에 간다", next: "surrender", effect: s => { s.sanity -= 3; } }
      ]
    },
  
    surrender: {
      chapter: "Surrender",
      text: "당신은 모든 것을 털어놓았다. 경찰은 문서를 접수하지만, 기록은 곧 '환각 사례'로 분류된다. 몇몇은 당신의 정신 상태를 우려한다.",
      portrait: "⚑",
      choices: [
        { text: "심리 치료를 받는다", next: "hospitalize", effect: s => { s.sanity += 5; } },
        { text: "증거를 가지고 반박을 계속한다", next: "postOnline", effect: s => { s.sanity -= 2; } }
      ]
    },
  
    hospitalize: {
      chapter: "Clinic",
      text: "의사는 당신에게 안정과 약을 권한다. 당신은 약간의 평온을 느끼지만, 밤이면 같은 문장이 소곤거린다. 치료는 진정한 해답일까?",
      portrait: "♢",
      choices: [
        { text: "치료를 받아들인다", next: "END_institution", effect: s => { s.sanity = 30; s.flags.institution = true; } },
        { text: "약을 끊고 증거를 다시 찾는다", next: "visitBuilding", effect: s => { s.sanity -= 8; } }
      ]
    },
  
    revealHidden: {
      chapter: "Reveal",
      text: "숨겼던 장소에서 또 다른 파일을 찾는다. 그 파일은 당신의 목소리로 녹음된 메모다 — 당신이 말한 기억들, 당신이 말한 단어들이 들어있다.",
      portrait: "◐",
      choices: [
        { text: "녹음을 다시 듣고 이해하려 한다", next: "restoreMemory", effect: s => { s.sanity -= 6; s.memory += 2; } },
        { text: "모든 것을 부정한다", next: "denyEverything", effect: s => { s.sanity -= 4; } }
      ]
    },
  
    denyEverything: {
      chapter: "Blind",
      text: "부정은 잠시의 도피일 뿐이다. 그러나 당신은 자신을 보호하려 애쓴다. 외부의 시선은 더 무겁다.",
      portrait: "✖",
      choices: [
        { text: "혼자서 도망친다", next: "escape", effect: s => { s.sanity -= 5; } },
        { text: "이 모든 것을 기록으로 남긴다", next: "takeRecord", effect: s => { s.sanity -= 1; } }
      ]
    },
  
    /* Endings */
    END_loop: {
      chapter: "End — Loop",
      text: "눈을 감자 모든 기억은 잿더미로 변했다. 하지만 어느새 당신의 손 안에 다시 같은 파일이 있는 것을 느낀다.\n다시 시작한다.\n\n[루프 엔딩 — 끝나지 않는 반복]",
      portrait: "∞",
      choices: [
        { text: "처음부터 다시", next: "start" }
      ]
    },
  
    END_escape: {
      chapter: "End — Flee",
      text: "도망쳤다. 다른 이름, 다른 도시. 몇 주가 지나자 가장 사소한 단서가 당신을 찾아왔다 — 같은 문구, 같은 문장.\n불안은 완전히 떠나지 않았다.\n\n[도망친 엔딩 — 계속 쫓김]",
      portrait: "⤴",
      choices: [
        { text: "처음부터 다시", next: "start" }
      ]
    },
  
    END_vanish: {
      chapter: "End — Vanish",
      text: "모든 것을 버리고 떠났다. 아무도 당신을 찾지 못했다. 하지만 당신의 꿈 속에는 여전히 누군가 '시작'을 기다린다.\n\n[사라짐 엔딩 — 잔상만 남음]",
      portrait: "⋯",
      choices: [
        { text: "처음부터 다시", next: "start" }
      ]
    },
  
    END_institution: {
      chapter: "End — Institution",
      text: "당신은 병원에서 안정적인 치료를 받는다. 외부 세계는 조용해졌지만, 때때로 당신의 머릿속에 누군가의 목소리가 들려온다 — 끝나지 않았다.\n\n[입원 엔딩 — 부분적 회복]",
      portrait: "▒",
      choices: [
        { text: "처음부터 다시", next: "start" }
      ]
    }
  };
  
  /* -------------- Engine -------------- */
  
  const state = {
    current: 'start',
    history: [],
    sanity: 100,
    memory: 0,
    flags: {}
  };
  
  const MAX_HISTORY = 200;
  const $ = id => document.getElementById(id);
  
  // utility: corrupt text based on sanity
  function corruptText(text, sanity) {
    // when sanity low, introduce character noise and glitches
    if (sanity > 60) return text;
    const severity = Math.min(1, (60 - sanity) / 60); // 0..1
    let out = '';
    for (let ch of text) {
      if (Math.random() < 0.03 * severity) {
        // random symbol
        out += String.fromCharCode(0x2600 + Math.floor(Math.random()*50));
      } else if (Math.random() < 0.06 * severity) {
        // skip char (flicker)
        out += '';
      } else {
        out += ch;
      }
    }
    // occasional insertion
    if (Math.random() < 0.03 * severity) out = out.replace(/\b([가-힣A-Za-z])/, '▢$1');
    return out;
  }
  
  // typewriter with corruption & glitch effect
  let typerTimer = null;
  function typeWriter(text, el) {
    if (typerTimer) { clearTimeout(typerTimer); typerTimer = null; }
    el.classList.remove('glitch', 'flicker', 'corrupt');
    el.textContent = '';
    const base = text;
    const sanity = state.sanity;
    const chars = [...base];
    let i = 0;
    function step() {
      if (i >= chars.length) {
        // if sanity low, enable glitch class sometimes
        if (state.sanity < 40 && Math.random() < 0.5) {
          el.classList.add('glitch','flicker','corrupt');
          el.setAttribute('data-text', el.textContent);
        } else {
          el.classList.remove('glitch','flicker','corrupt');
        }
        return;
      }
      // possibly corrupt upcoming char
      const visible = corruptText(chars[i], state.sanity);
      el.textContent += visible;
      i++;
      let delay = 14;
      if ('.!?'.includes(chars[i-1])) delay = 200;
      if (state.sanity < 50) delay *= 1.4; // slower when unstable
      typerTimer = setTimeout(step, delay + Math.random()*40);
    }
    step();
  }
  
  // HUD update
  function updateHUD() {
    $('sanity').textContent = Math.max(0, Math.round(state.sanity));
    $('memory').textContent = state.memory;
  }
  
  // render scene
  function renderScene(id) {
    const scene = SCENES[id];
    if (!scene) { console.error('Unknown scene', id); return; }
  
    // update history
    state.history.push(state.current);
    if (state.history.length > MAX_HISTORY) state.history.shift();
    state.current = id;
  
    $('chapter').textContent = scene.chapter || '';
    $('portrait').textContent = scene.portrait || '';
    $('status').textContent = (id.startsWith('END_')) ? "[엔딩]" : "[진행중]";
  
    // narration w/ typewriter
    typeWriter(scene.text, $('narration'));
  
    // choices
    const choicesWrap = $('choices');
    choicesWrap.innerHTML = '';
    (scene.choices || []).forEach((ch, idx) => {
      // condition
      if (ch.condition && typeof ch.condition === 'function') {
        try { if (!ch.condition(state)) return; } catch(e){ return; }
      }
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<strong>${ch.text}</strong>` + (ch.sub ? `<div class="small muted">${ch.sub}</div>` : '');
      // choices sometimes flicker/unreliable if sanity low
      if (state.sanity < 30 && Math.random() < 0.2) {
        // disable or shuffle option text to create anxiety
        btn.setAttribute('disabled','true');
        btn.title = "선택이 잠시 사라졌습니다...";
      }
      btn.onclick = () => {
        if (btn.disabled) return;
        if (ch.effect && typeof ch.effect === 'function') {
          try { ch.effect(state); } catch(e){ console.warn(e); }
        }
        // apply passive decay/changes per choice
        // small natural sanity decay over time
        state.sanity -= 0.8 + Math.random()*0.8;
        // clamp
        state.sanity = Math.max(-5, Math.min(120, state.sanity));
        updateHUD();
  
        // UX delay
        setTimeout(() => {
          $('narration').textContent = '';
          renderScene(ch.next);
          autoSave();
        }, 180);
      };
      choicesWrap.appendChild(btn);
    });
  
    // small automatic conversions — when sanity extremely low, force certain events
    if (state.sanity <= 0 && !state.flags.triggeredInsane) {
      state.flags.triggeredInsane = true;
      // after a bit, jump to dream collapse (END_loop)
      setTimeout(()=> {
        renderScene('END_loop');
        autoSave();
      }, 2200);
    }
  
    updateHUD();
  }
  
  /* ---------- Save / Load / Undo / Restart ---------- */
  function autoSave(){
    const sv = {
      current: state.current, sanity: state.sanity, memory: state.memory, flags: state.flags, history: state.history
    };
    localStorage.setItem('napo_save', JSON.stringify(sv));
  }
  
  function saveGame(){
    autoSave();
    flashMsg("게임 저장됨");
  }
  
  function loadGame(){
    const raw = localStorage.getItem('napo_save');
    if (!raw) return flashMsg("저장된 게임 없음");
    try {
      const sv = JSON.parse(raw);
      state.current = sv.current || 'start';
      state.sanity = sv.sanity || 100;
      state.memory = sv.memory || 0;
      state.flags = sv.flags || {};
      state.history = sv.history || [];
      renderScene(state.current);
      flashMsg("저장 불러오기 완료");
    } catch(e) { console.error(e); flashMsg("불러오기 실패"); }
  }
  
  function undo(){
    if (!state.history.length) return flashMsg("되돌릴 수 없습니다");
    const prev = state.history.pop();
    state.current = prev;
    renderScene(prev);
    flashMsg("이전으로 되돌림");
  }
  
  function restart(){
    if (!confirm("처음부터 다시 시작하시겠습니까? 현재 진행은 초기화됩니다.")) return;
    state.current = 'start';
    state.history = [];
    state.sanity = 100;
    state.memory = 0;
    state.flags = {};
    renderScene('start');
    autoSave();
  }
  
  /* ---------- Simple flash message via status ---------- */
  let statusTimer = null;
  function flashMsg(msg){
    const old = $('status').textContent;
    $('status').textContent = msg;
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(()=> { $('status').textContent = (state.current && state.current.startsWith('END_')) ? "[엔딩]" : "[진행중]"; }, 1600);
  }
  
  /* ---------- WebAudio: ambient drone ---------- */
  let audioCtx = null;
  let droneNode = null;
  let playing = false;
  
  function startDrone(){
    if (playing) return;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = 40 + Math.random()*30; // low drone
      g.gain.value = 0.02;
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.2 + Math.random()*0.3;
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      lfo.start();
      droneNode = { o, lfo, g };
      playing = true;
    } catch(e) { console.warn("Audio start failed", e); }
  }
  function stopDrone(){
    if (!playing || !droneNode) return;
    try {
      droneNode.o.stop();
      droneNode.lfo.stop();
      audioCtx.close();
    } catch(e){}
    playing = false;
    droneNode = null;
    audioCtx = null;
  }
  
  /* ---------- Init ---------- */
  (function init(){
    // hook buttons
    $('saveBtn').addEventListener('click', saveGame);
    $('loadBtn').addEventListener('click', loadGame);
    $('undoBtn').addEventListener('click', undo);
    $('restartBtn').addEventListener('click', restart);
    $('stopSoundBtn').addEventListener('click', () => {
      if (playing) { stopDrone(); $('stopSoundBtn').textContent = '사운드 켜기'; } 
      else { startDrone(); $('stopSoundBtn').textContent = '사운드 끄기'; }
    });
  
    // keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveGame(); }
      if (e.key === 'r' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); restart(); }
      if (e.key === 'u' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); }
    });
  
    // autoload if exists
    const raw = localStorage.getItem('napo_save');
    if (raw) {
      try {
        const sv = JSON.parse(raw);
        state.current = sv.current || 'start';
        state.sanity = sv.sanity || 100;
        state.memory = sv.memory || 0;
        state.flags = sv.flags || {};
        state.history = sv.history || [];
        flashMsg("저장된 게임 불러옴 — 계속하려면 선택하세요");
      } catch(e) { console.warn("load fail"); }
    }
  
    // start ambient drone
    startDrone();
    renderScene(state.current);
  })();
  