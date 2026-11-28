(() => {
  const DATA = window.WIKI_DATA;
  const ITEMS = DATA.items;
  const ITEMS_BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
  const SETS = DATA.sets;
  const SETS_BY_ID = Object.fromEntries(SETS.map((s) => [s.id, s]));
  const BOSSES = DATA.bosses || [];
  const BOSSES_BY_ID = Object.fromEntries(BOSSES.map((b) => [b.id, b]));

  const QUALITY_META = [
    { q: 0, name: "白色", mult: 1, sellDiv: 2, color: "var(--q-0-text)" },
    { q: 1, name: "绿色", mult: 2, sellDiv: 3, color: "var(--q-1-text)" },
    { q: 2, name: "蓝色", mult: 4, sellDiv: 4, color: "var(--q-2-text)" },
    { q: 3, name: "紫色", mult: 8, sellDiv: 5, color: "var(--q-3-text)" },
    { q: 4, name: "橙色", mult: 16, sellDiv: 6, color: "var(--q-4-text)" },
  ];

  const state = {
    tab: "home",
    infoboxKind: "item",
    selectedId: 11, // 默认展示极寒之剑作为示例
    selectedBossId: 7,
    selectedEncounterIdx: 0,
    selectedQuality: 1,
    filterSlot: "全部",
    filterSource: "全部",
    bossBranch: "main",
    bossDiff: "expert",
    infoboxDiff: "expert",
    filterText: "",
    sortKey: "reqLevel",
    sortDir: 1,
    sim: { 上衣: 224, 裤子: 324, 鞋子: 424, 戒指: 524, 项链: 624 },
  };

  const DIFF_META = {
    normal: {
      label: "🟢 普通模式",
      sub: "轻松愉快的旅程",
      color: "#22c55e",
      defFactor: 0.5,
      banner: "生命 ×1.0 ｜ 攻击 ×0.8 ｜ 防御抵扣 ×0.5 ｜ 反伤 ×1.0 ｜ 出手间隔 ×1.2 ｜ 技能冷却 ×1.5（动作间隙大、容错高）",
    },
    expert: {
      label: "🟠 专家模式",
      sub: "有挑战的完整体验",
      color: "#f97316",
      defFactor: 0.75,
      banner: "生命 ×1.2 ｜ 攻击 ×1.2 ｜ 防御抵扣 ×0.75 ｜ 反伤 ×1.5 ｜ 出手间隔 ×1.0 ｜ 技能冷却 ×1.0（通关影月城解锁大师）",
    },
    master: {
      label: "🔴 大师模式",
      sub: "警告！极具挑战。",
      color: "#ef4444",
      banner: "生命 ×1.5 ｜ 攻击 ×1.6 ｜ 防御抵扣 ×1.0 ｜ 反伤 ×2.0 ｜ 独立大师 AI：攻击欲望大幅增加 ｜ 掉落专属大师护符（701～706）",
      defFactor: 1.0,
    },
  };

  // 系列主题色用于 SVG 矢量图标
  function getAccentColor(item) {
    if (item.setId && SETS_BY_ID[item.setId]) return SETS_BY_ID[item.setId].tierColor;
    if (item.setId === "beast_high") return "#b45309";
    if (item.name.includes("黄金")) return "#eab308";
    if (item.name.includes("月之精华")) return "#60a5fa";
    if (item.name.includes("极寒") || item.name.includes("寒冰")) return "#06b6d4";
    if (item.name.includes("龙") || item.name.includes("赤·炎")) return "#f97316";
    if (item.name.includes("暗黑") || item.name.includes("黑刀") || item.name.includes("灵·灭")) return "#a855f7";
    if (item.name.includes("血")) return "#dc2626";
    if (item.name.includes("魔")) return "#38bdf8";
    return "#94a3b8";
  }

  function renderIconHtml(item, size = 28) {
    if (item.realIcon) {
      return `<img src="${item.realIcon}" alt="${item.name}" style="width:${size}px;height:${size}px;" />`;
    }
    const c = getAccentColor(item);
    const s = item.slot;
    let path = "";
    if (s === "剑") {
      path = `<path d="M22 4L28 4L28 10L14 24L18 28L15 31L10 26L6 30L3 27L7 23L2 18L5 15L9 19Z" fill="${c}" stroke="#111" stroke-width="1.4"/>`;
    } else if (s === "杖") {
      path = `<circle cx="23" cy="9" r="5" fill="${c}" stroke="#111" stroke-width="1.4"/><path d="M19 13L5 27L8 30L22 16Z" fill="#a16207" stroke="#111" stroke-width="1.2"/>`;
    } else if (s === "上衣") {
      path = `<path d="M9 5L13 8H19L23 5L29 10L26 16L23 14V28H9V14L6 16L3 10Z" fill="${c}" stroke="#111" stroke-width="1.4"/>`;
    } else if (s === "裤子") {
      path = `<path d="M8 5H24L26 28H18L16 15L14 28H6Z" fill="${c}" stroke="#111" stroke-width="1.4"/>`;
    } else if (s === "鞋子") {
      path = `<path d="M9 6H17V18L26 21V27H7V6Z" fill="${c}" stroke="#111" stroke-width="1.4"/>`;
    } else if (s === "戒指") {
      path = `<circle cx="16" cy="17" r="8" fill="none" stroke="${c}" stroke-width="4"/><circle cx="16" cy="7" r="3.5" fill="#fef08a" stroke="#111" stroke-width="1.2"/>`;
    } else if (s === "项链") {
      path = `<path d="M7 8C7 17 25 17 25 8" fill="none" stroke="#cbd5e1" stroke-width="2.2"/><polygon points="16,14 21,21 16,28 11,21" fill="${c}" stroke="#111" stroke-width="1.3"/>`;
    } else if (s === "护符") {
      path = `<polygon points="16,4 27,16 16,28 5,16" fill="${c}" stroke="#111" stroke-width="1.4"/>`;
    } else {
      path = `<path d="M12 5H20V9L25 16V26C25 27.5 23.5 29 22 29H10C8.5 29 7 27.5 7 26V16L12 9Z" fill="${c}" stroke="#111" stroke-width="1.4"/>`;
    }
    return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">${path}</svg>`;
  }

  function calcPrices(basePrice) {
    return QUALITY_META.map((qm) => {
      const buy = basePrice * qm.mult;
      const sell = Math.floor(buy / qm.sellDiv);
      return { ...qm, buy, sell };
    });
  }

  function formatStatRange(st, quality) {
    if (st.isPct) {
      if (quality === 4) {
        const maxVal = Math.ceil(st.value * 1.1 * 1000 - 1e-8) / 1000;
        return `${(maxVal * 100).toFixed(2).replace(/\.?0+$/, "")}%（满值）`;
      }
      const minVal = Math.ceil(st.value * 0.9 * 1000 - 1e-8) / 1000;
      const maxVal = Math.ceil(st.value * 1.1 * 1000 - 1e-8) / 1000;
      return `${(minVal * 100).toFixed(2).replace(/\.?0+$/, "")}% ～ ${(maxVal * 100).toFixed(2).replace(/\.?0+$/, "")}%`;
    }
    if (quality === 4) {
      return `${Math.round(st.value * 1.1)}（满值）`;
    }
    return `${Math.round(st.value * 0.9)} ～ ${Math.round(st.value * 1.1)}`;
  }

  function getGreenBonusText(item, quality) {
    if (item.greenTrait) return item.greenTrait;
    if (!item.baseStats.length) return "无";
    const priority = [4, 3, 1, 2];
    for (const pid of priority) {
      const hit = item.baseStats.find((s) => s.id === pid);
      if (hit) {
        const mult = quality === 4 ? 0.25 : 0.2;
        return `${hit.name} +${Math.max(1, Math.round(hit.value * mult))}（20%优先词条）`;
      }
    }
    return "随机基础属性 +20%";
  }

  function getBossEncounters(boss, branch) {
    const list = branch === "bloodline" ? boss.bloodlineEncounters : boss.mainEncounters;
    return list && list.length ? list : boss.mainEncounters || [];
  }

  function renderBossInfobox(boss) {
    const card = document.getElementById("infoboxCard");
    const br = state.bossBranch;
    const df = state.infoboxDiff;
    const dm = DIFF_META[df];
    const encs = getBossEncounters(boss, br);
    const encIdx = Math.min(state.selectedEncounterIdx, Math.max(0, encs.length - 1));
    const bData = encs[encIdx];
    const hpVal = bData.hp[df];
    const defRed = (bData.def * dm.defFactor).toFixed(2).replace(/\.?0+$/, "");

    const visibleDropIds = (boss.dropIds || []).filter((id) => df === "master" || id < 701 || id > 706);
    const dropChips = [...visibleDropIds, ...(boss.breakthroughIds || [])]
      .map((id) => ITEMS_BY_ID[id])
      .filter(Boolean)
      .map(
        (it) =>
          `<button class="pill-btn" data-pick-item="${it.id}" style="font-size:11.5px;padding:2px 8px">${it.name}</button>`
      )
      .join(" ");

    const visibleMechanics = boss.mechanics.filter(
      (m) => df === "master" || (!m.includes("护符") && !m.includes("极寒结晶"))
    );

    card.innerHTML = `
      <div class="infobox-header" style="border-bottom: 3px solid ${dm.color}">
        <span>👹 ${boss.name}</span>
        <span class="infobox-id">${br === "bloodline" ? "狼族血脉" : "常规主线"} · #${boss.id}</span>
      </div>
      <div class="infobox-showcase">
        <img class="infobox-boss-avatar" src="${boss.portrait}" alt="${boss.name}" style="border-color:${dm.color}" />
        <div class="diff-tabs" style="justify-content:center">
          ${["normal", "expert", "master"]
            .map(
              (k) =>
                `<button class="q-btn ${k === df ? "active" : ""}" data-infobox-diff="${k}" style="color:${DIFF_META[k].color}">${DIFF_META[k].label.slice(2)}</button>`
            )
            .join("")}
        </div>
        ${
          encs.length > 1
            ? `<div class="diff-tabs" style="justify-content:center;margin-top:6px">
                ${encs
                  .map(
                    (e, i) =>
                      `<button class="pill-btn ${i === encIdx ? "active" : ""}" data-enc-idx="${i}" style="font-size:11.5px;padding:2px 8px">${e.stage} Lv.${e.level}</button>`
                  )
                  .join("")}
               </div>`
            : ""
        }
      </div>
      <table class="infobox-table">
        <tr><th>出场关卡</th><td><strong>${bData.stage}</strong> (Lv.${bData.level})</td></tr>
        <tr>
          <th>生命值</th>
          <td>
            <div style="font-size:16px;font-weight:800;color:${dm.color}">${hpVal.toLocaleString()}</div>
          </td>
        </tr>
        <tr><th>基础防御</th><td><strong>${bData.def}</strong> <small style="color:var(--text-muted)">(当前每击减伤 ${defRed})</small></td></tr>
        <tr>
          <th>招式技能<br><small>(${dm.label.slice(2)})</small></th>
          <td>
            ${bData.skills
              .map((sk) => {
                const dmg = sk.damage ? sk.damage[df] : 0;
                const cd = sk.cooldown ? sk.cooldown[df] : 0;
                return `
                  <div style="margin-bottom:6px;padding-bottom:5px;border-bottom:1px dashed var(--border-main)">
                    <strong>${sk.name}</strong> <span class="tag">${sk.type}</span>
                    ${cd ? `<span class="tag">CD ${cd}s</span>` : ""}
                    ${dmg ? `<span class="tag" style="border-color:${dm.color};color:${dm.color}">伤 ${dmg}</span>` : ""}
                  </div>`;
              })
              .join("")}
          </td>
        </tr>
        <tr>
          <th>核心机制</th>
          <td>
            ${
              df === "master"
                ? `<div style="margin-bottom:6px;padding:5px 8px;border-radius:4px;background:rgba(239,68,68,0.12);border-left:3px solid #ef4444;font-size:12px"><strong>🔴 独立大师 AI：</strong>攻击欲望大幅增加，连招压制与追击节奏显著高于普通/专家。</div>`
                : ""
            }
            <ul style="margin:0;padding-left:16px;font-size:12.5px">
              ${visibleMechanics.map((m) => `<li>${m}</li>`).join("")}
            </ul>
            ${boss.tips ? `<div class="tips-box"><strong>💡 实战技巧：</strong>${boss.tips}</div>` : ""}
          </td>
        </tr>
        ${
          dropChips
            ? `<tr><th>掉落</th><td><div style="display:flex;flex-wrap:wrap;gap:4px">${dropChips}</div></td></tr>`
            : ""
        }
      </table>
    `;

    card.querySelectorAll("[data-infobox-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.infoboxDiff = btn.dataset.infoboxDiff;
        renderInfobox();
      });
    });
    card.querySelectorAll("[data-enc-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedEncounterIdx = Number(btn.dataset.encIdx);
        renderInfobox();
      });
    });
    card.querySelectorAll("[data-pick-item]").forEach((btn) => {
      btn.addEventListener("click", () => selectItem(Number(btn.dataset.pickItem)));
    });
  }

  function renderInfobox() {
    const empty = document.getElementById("infoboxEmpty");
    const card = document.getElementById("infoboxCard");
    if (state.infoboxKind === "boss") {
      const boss = BOSSES_BY_ID[state.selectedBossId];
      if (boss) {
        empty.classList.add("hidden");
        card.classList.remove("hidden");
        renderBossInfobox(boss);
        return;
      }
    }
    const item = ITEMS_BY_ID[state.selectedId];
    if (!item) {
      empty.classList.remove("hidden");
      card.classList.add("hidden");
      return;
    }
    empty.classList.add("hidden");
    card.classList.remove("hidden");

    const isEquip = item.slot !== "消耗品/材料";
    const q = isEquip ? state.selectedQuality : 0;
    const qMeta = QUALITY_META[q];
    const prices = calcPrices(item.basePrice);
    const activePrice = prices[q];
    const setObj = item.setId
      ? SETS_BY_ID[item.setId === "beast_high" ? "beast" : item.setId]
      : null;

    const L = item.reqLevel;
    const dodgeCap = Math.min(6, Math.round(2 * (0.3 + 0.027 * L) * 10) / 10);
    const critCap = Math.min(9, Math.round(2 * (0.45 + 0.0405 * L) * 10) / 10);

    card.innerHTML = `
      <div class="infobox-header" style="border-bottom: 3px solid ${qMeta.color}">
        <span>${item.name}</span>
        <span class="infobox-id">ID #${item.id}</span>
      </div>
      <div class="infobox-showcase">
        <div class="infobox-big-slot" style="border-color:${qMeta.color}">
          ${renderIconHtml(item, 54)}
        </div>
        ${
          isEquip
            ? `<div class="quality-tabs">
                ${QUALITY_META.map(
                  (m) => `
                  <button class="q-btn ${m.q === q ? "active" : ""}" data-q="${m.q}" style="color:${m.color}">
                    ${m.name}
                  </button>`
                ).join("")}
               </div>`
            : `<span class="tag">消耗品 / 突破材料</span>`
        }
      </div>
      <table class="infobox-table">
        <tr><th>部位 / 类型</th><td>${item.slot}${item.paused ? ' <span class="tag paused">暂停产出</span>' : ""}</td></tr>
        <tr><th>穿戴等级</th><td><strong>Lv.${item.reqLevel}</strong></td></tr>
        ${
          setObj
            ? `<tr><th>所属套装</th><td><a href="#set-${setObj.id}" class="set-jump" data-set="${setObj.id}">${setObj.name}</a></td></tr>`
            : ""
        }
        <tr>
          <th>基础属性<br><small>(模板 / 浮动)</small></th>
          <td>
            ${
              item.baseStats.length
                ? item.baseStats
                    .map(
                      (st) =>
                        `<div><strong>${st.name}：</strong>${st.display} <span style="color:var(--text-muted)">(${formatStatRange(st, q)})</span></div>`
                    )
                    .join("")
                : "无直接面板属性"
            }
          </td>
        </tr>
        ${
          isEquip && q >= 1
            ? `<tr><th style="color:var(--q-1-text)">绿色词条</th><td style="color:var(--q-1-text);font-weight:600">${getGreenBonusText(item, q)}</td></tr>`
            : ""
        }
        ${
          isEquip && q >= 2
            ? `<tr><th style="color:var(--q-2-text)">蓝色词条</th><td>随机：闪避(最高 ${dodgeCap}%) / 暴击(最高 ${critCap}%) / 回血 / 回魔</td></tr>`
            : ""
        }
        ${
          isEquip && q >= 3
            ? `<tr><th style="color:var(--q-3-text)">紫色词条</th><td>随机百分比属性加成（生命/魔法/攻击/防御%）</td></tr>`
            : ""
        }
        <tr>
          <th>价格参考</th>
          <td>
            ${
              isEquip
                ? `<div><strong>${qMeta.name}买价：</strong>${activePrice.buy.toLocaleString()} 金币${q === 4 ? "（不可直购）" : ""}</div>
                   <div><strong>${qMeta.name}卖价：</strong>${activePrice.sell.toLocaleString()} 金币</div>`
                : `<div><strong>售价：</strong>${item.basePrice.toLocaleString()} 金币</div>`
            }
          </td>
        </tr>
        <tr>
          <th>获取途径</th>
          <td>
            <ul style="margin:0;padding-left:16px">
              ${item.sources.map((s) => `<li>${s}</li>`).join("")}
            </ul>
          </td>
        </tr>
      </table>
      <div class="infobox-quote">“${item.desc}”</div>
    `;

    card.querySelectorAll(".q-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedQuality = Number(btn.dataset.q);
        renderInfobox();
      });
    });

    card.querySelectorAll(".set-jump").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        switchTab("sets");
      });
    });
  }

  function selectItem(id) {
    state.infoboxKind = "item";
    state.selectedId = id;
    renderInfobox();
    if (window.innerWidth <= 1120) {
      document.getElementById("infoboxPanel").classList.add("open");
      document.getElementById("infoboxBackdrop").classList.remove("hidden");
    }
    document.querySelectorAll("tr[data-id]").forEach((tr) => {
      tr.classList.toggle("selected-row", Number(tr.dataset.id) === id);
    });
  }

  function selectBoss(id, encIdx = 0) {
    state.infoboxKind = "boss";
    state.selectedBossId = id;
    state.selectedEncounterIdx = encIdx;
    state.infoboxDiff = state.bossDiff;
    renderInfobox();
    if (window.innerWidth <= 1120) {
      document.getElementById("infoboxPanel").classList.add("open");
      document.getElementById("infoboxBackdrop").classList.remove("hidden");
    }
    document.querySelectorAll(".boss-card[data-boss-id]").forEach((card) => {
      card.classList.toggle("selected-boss", Number(card.dataset.bossId) === id);
    });
  }

  function itemRowHtml(it) {
    const tags = [];
    if (it.inShop && it.id < 1000) tags.push('<span class="tag shop">商店</span>');
    if (it.inKingBox) tags.push('<span class="tag box">王者盲盒</span>');
    if (it.inLegendBox) tags.push('<span class="tag box">传说盲盒</span>');
    if (it.greenTrait) tags.push('<span class="tag boss">特性</span>');
    if (it.paused) tags.push('<span class="tag paused">暂停</span>');

    const statStr = it.baseStats.map((s) => `${s.name} ${s.display}`).join(" / ") || "—";
    return `
      <tr data-id="${it.id}" class="${state.selectedId === it.id ? "selected-row" : ""}">
        <td><code>#${it.id}</code></td>
        <td>
          <div class="item-cell">
            <div class="item-icon-slot">${renderIconHtml(it, 26)}</div>
            <div>
              <strong>${it.name}</strong>
              <div style="font-size:11.5px;color:var(--text-muted)">${it.slot}</div>
            </div>
          </div>
        </td>
        <td><strong>Lv.${it.reqLevel}</strong></td>
        <td>${statStr}${it.greenTrait ? `<div style="font-size:12px;color:var(--q-1-text)">★ ${it.greenTrait}</div>` : ""}</td>
        <td>${it.basePrice.toLocaleString()}</td>
        <td>${tags.join(" ") || '<span class="tag">掉落</span>'}</td>
      </tr>
    `;
  }

  function bindTableRows(container) {
    container.querySelectorAll("tr[data-id]").forEach((tr) => {
      tr.addEventListener("click", () => selectItem(Number(tr.dataset.id)));
    });
    container.querySelectorAll("[data-pick-id]").forEach((el) => {
      el.addEventListener("click", () => selectItem(Number(el.dataset.pickId)));
    });
  }

  function renderHome() {
    return `
      <h1 class="wiki-h1">⚔️ 勇者之路 2 超级版 Wiki</h1>
      <p class="wiki-lead">参考泰拉瑞亚 Wiki 版式编撰的全量装备图鉴、套装共鸣指南、掉落检索与数值百科。</p>

      <div class="notice-box">
        <strong>版权与维护声明：</strong>《勇者之路 2 超级版》由 <strong>KinMan谨漫</strong> 维护。本维基数据直接提取自当前源码（<code>道具数据.as</code>、<code>morgan_guide_content.json</code> 及各配置表），共收录 <strong>${ITEMS.length}</strong> 件道具/装备与 <strong>${SETS.length}</strong> 套套装。
      </div>

      <div class="portal-grid">
        <div class="portal-card" data-go="items">
          <div class="portal-card-title">📦 全量装备图鉴</div>
          <div class="portal-card-desc">按部位、来源、等级筛选全部装备，点击任意行查看右侧 Infobox 详情与各品质价格。</div>
        </div>
        <div class="portal-card" data-go="weapons">
          <div class="portal-card-title">⚔️ 武器库（剑 / 杖）</div>
          <div class="portal-card-desc">战士剑盾流与法师暴击流全武器对比，含 Boss 专武固定绿词条详解。</div>
        </div>
        <div class="portal-card" data-go="bosses">
          <div class="portal-card-title">👹 首领图鉴 (Boss Wiki)</div>
          <div class="portal-card-desc">全 ${BOSSES.length} 位主线与血月首领头像、招式名称、冷却、三难度数值与机制解析。</div>
        </div>
        <div class="portal-card" data-go="sets">
          <div class="portal-card-title">🛡️ 套装与 3+2 模拟器</div>
          <div class="portal-card-desc">查看 21 套套装属性，实时模拟 Boss 套装防具 3 件 + 首饰 2 件混搭共鸣。</div>
        </div>
        <div class="portal-card" data-go="progression">
          <div class="portal-card-title">📈 常规阶段开荒攻略</div>
          <div class="portal-card-desc">常规主线 10 个阶段绿装面板对比与强势武器窗口推荐（不含狼族血脉）。</div>
        </div>
        <div class="portal-card" data-go="bloodline">
          <div class="portal-card-title">🐺 狼族血脉专属攻略</div>
          <div class="portal-card-desc">1级饿狼套+血泪开局、雪山新顺序、等级偏移与血月II阶段狼王芬加尔全解。</div>
        </div>
        <div class="portal-card" data-go="drops">
          <div class="portal-card-title">🗺️ 关卡掉落 &amp; 摩根指南</div>
          <div class="portal-card-desc">第 1～9 关全部 Boss 与精英怪稀有池、等级突破道具与品质概率。</div>
        </div>
        <div class="portal-card" data-go="mechanics">
          <div class="portal-card-title">🔥 状态抵消 &amp; 词条公式</div>
          <div class="portal-card-desc">狂化 / 冰镇 / 灼烧相互作用、血月机制、装备成长与蓝词条上限公式。</div>
        </div>
      </div>

      <h2 class="wiki-h2">⭐ 热门毕业与代表装备速览</h2>
      <div class="table-wrap">
        <table class="terraria">
          <thead>
            <tr><th>ID</th><th>装备</th><th>等级</th><th>基础属性与特性</th><th>基础价</th><th>标签</th></tr>
          </thead>
          <tbody>
            ${[11, 111, 12, 112, 10, 110, 16, 116, 13, 113, 207, 706]
              .map((id) => ITEMS_BY_ID[id])
              .filter(Boolean)
              .map(itemRowHtml)
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderItemsPage(onlyWeapons = false) {
    const slots = onlyWeapons
      ? ["全部", "剑", "杖"]
      : ["全部", "剑", "杖", "上衣", "裤子", "鞋子", "戒指", "项链", "护符", "消耗品/材料"];

    let list = ITEMS.filter((it) => {
      if (onlyWeapons && it.slot !== "剑" && it.slot !== "杖") return false;
      if (!onlyWeapons && state.filterSlot !== "全部" && it.slot !== state.filterSlot) return false;
      if (onlyWeapons && state.filterSlot !== "全部" && ["剑", "杖"].includes(state.filterSlot) && it.slot !== state.filterSlot) return false;
      if (state.filterSource === "商店" && !it.inShop) return false;
      if (state.filterSource === "盲盒" && !it.inKingBox && !it.inLegendBox) return false;
      if (state.filterSource === "专武/护符" && !it.greenTrait) return false;
      if (state.filterText) {
        const q = state.filterText.toLowerCase();
        const hay = `${it.id} ${it.name} ${it.desc} ${it.greenTrait || ""} ${it.sources.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      const k = state.sortKey;
      let va = a[k], vb = b[k];
      if (typeof va === "string") return va.localeCompare(vb) * state.sortDir;
      return (va - vb) * state.sortDir;
    });

    return `
      <h1 class="wiki-h1">${onlyWeapons ? "⚔️ 武器图鉴（剑 / 杖）" : "📦 全量装备图鉴"}</h1>
      <p class="wiki-lead">共筛选出 <strong>${list.length}</strong> 条记录。点击表头可排序，点击任意行在右侧 Infobox 查看各品质价格与浮动区间。</p>

      <div class="filter-bar">
        <div class="filter-pills">
          ${slots
            .map(
              (s) =>
                `<button class="pill-btn ${state.filterSlot === s ? "active" : ""}" data-slot="${s}">${s}</button>`
            )
            .join("")}
        </div>
        <select id="sourceFilter">
          <option value="全部" ${state.filterSource === "全部" ? "selected" : ""}>全部来源</option>
          <option value="商店" ${state.filterSource === "商店" ? "selected" : ""}>商店可购</option>
          <option value="盲盒" ${state.filterSource === "盲盒" ? "selected" : ""}>王者/传说盲盒</option>
          <option value="专武/护符" ${state.filterSource === "专武/护符" ? "selected" : ""}>带固定绿词条</option>
        </select>
        <input type="text" id="localFilter" placeholder="表内关键字过滤..." value="${state.filterText}" />
      </div>

      <div class="table-wrap">
        <table class="terraria">
          <thead>
            <tr>
              <th class="sortable" data-sort="id">ID</th>
              <th class="sortable" data-sort="name">名称</th>
              <th class="sortable" data-sort="reqLevel">等级</th>
              <th>基础属性与绿色特性</th>
              <th class="sortable" data-sort="basePrice">基础价</th>
              <th>标签</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(itemRowHtml).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function evaluateSimulator() {
    const picked = Object.values(state.sim).map((id) => ITEMS_BY_ID[id]).filter(Boolean);
    const counts = {};
    picked.forEach((it) => {
      const sid = it.setId === "beast_high" ? "beast" : it.setId;
      if (sid) counts[sid] = (counts[sid] || 0) + 1;
    });

    const armorIds = [state.sim.上衣, state.sim.裤子, state.sim.鞋子].map((id) => {
      const s = ITEMS_BY_ID[id]?.setId;
      return s === "beast_high" ? "beast" : s;
    });
    const accIds = [state.sim.戒指, state.sim.项链].map((id) => {
      const s = ITEMS_BY_ID[id]?.setId;
      return s === "beast_high" ? "beast" : s;
    });
    const armorSet = armorIds[0] && armorIds.every((x) => x === armorIds[0]) ? armorIds[0] : null;
    const accSet = accIds[0] && accIds.every((x) => x === accIds[0]) ? accIds[0] : null;

    const results = [];
    // 5件套检查
    Object.entries(counts).forEach(([sid, cnt]) => {
      const sObj = SETS_BY_ID[sid];
      if (!sObj) return;
      if (cnt === 5) {
        results.push(`<strong>【${sObj.name} · 五件完整】</strong>${sObj.fullEffect}`);
      }
    });

    if (results.length === 0) {
      if (armorSet) {
        const sObj = SETS_BY_ID[armorSet];
        if (sObj && sObj.category.includes("3件")) {
          results.push(`<strong>【${sObj.name} · 防具3件】</strong>${sObj.fullEffect}`);
        } else if (sObj && sObj.groupEffect && !["paladin", "gold", "true_gold", "adventurer"].includes(armorSet)) {
          results.push(`<strong>【${sObj.name} · 防具组 (40%)】</strong>${sObj.id === "demon" ? "复用忍者防具效果（移速+2、闪避+10%、虚化+15%、跳跃+30%、拾取下穿）" : sObj.groupEffect}`);
        }
      }
      if (accSet) {
        const sObj = SETS_BY_ID[accSet];
        if (sObj && sObj.category.includes("2件")) {
          results.push(`<strong>【${sObj.name} · 首饰2件】</strong>${sObj.fullEffect}`);
        } else if (sObj && sObj.groupEffect && !["paladin", "gold", "true_gold", "adventurer"].includes(accSet)) {
          results.push(`<strong>【${sObj.name} · 首饰组 (40%)】</strong>${sObj.id === "demon" ? "成功闪避后暴击100%、闪避+10%持续3秒" : sObj.groupEffect}`);
        }
      }
    }
    return results.length ? results : ["当前搭配未激活任何完整防具组（3件）或首饰组（2件）套装效果。"];
  }

  function renderSetsPage() {
    const slotOptions = (slot) =>
      ITEMS.filter((it) => it.slot === slot)
        .map(
          (it) =>
            `<option value="${it.id}" ${state.sim[slot] === it.id ? "selected" : ""}>${it.name} (Lv.${it.reqLevel})</option>`
        )
        .join("");

    const simMessages = evaluateSimulator();

    return `
      <h1 class="wiki-h1">🛡️ 套装百科 &amp; 共鸣模拟器</h1>
      <p class="wiki-lead">普通防具 3 件、首饰 2 件各自独立激活；Boss 套装支持 <strong>3+2 混搭</strong>（各获 40% 效果，五件同套补足至 100%）。</p>

      <div class="notice-box info">
        <strong>🧪 套装共鸣模拟器（实时计算）：</strong>
        <div class="sim-grid">
          ${["上衣", "裤子", "鞋子", "戒指", "项链"]
            .map(
              (slot) => `
              <div class="sim-field">
                <label>${slot}</label>
                <select class="sim-select" data-slot="${slot}">${slotOptions(slot)}</select>
              </div>`
            )
            .join("")}
        </div>
        <div class="sim-result">
          ${simMessages.map((m) => `<div>✅ ${m}</div>`).join("")}
        </div>
      </div>

      ${SETS.map(
        (s) => `
        <div class="set-card" id="set-${s.id}" style="border-left: 5px solid ${s.tierColor}">
          <div class="set-card-head">
            <strong style="font-size:16px">${s.name}</strong>
            <span class="tag">${s.category}</span>
            <span class="tag">${s.levelRange}</span>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:6px">${s.rule}</div>
          <ul style="margin:4px 0 10px;padding-left:18px;font-size:13.5px">
            ${s.effects.map((e) => `<li>${e}</li>`).join("")}
          </ul>
          <div class="set-pieces">
            ${s.pieces
              .map((pid) => ITEMS_BY_ID[pid])
              .filter(Boolean)
              .map(
                (p) => `
                <div class="piece-chip" data-pick-id="${p.id}">
                  <div class="item-icon-slot" style="width:24px;height:24px">${renderIconHtml(p, 20)}</div>
                  <span>${p.name} <small style="color:var(--text-muted)">Lv.${p.reqLevel}</small></span>
                </div>`
              )
              .join("")}
          </div>
        </div>`
      ).join("")}
    `;
  }

  function renderAmuletsPage() {
    const amulets = ITEMS.filter((it) => it.slot === "护符");
    const consumables = ITEMS.filter((it) => it.slot === "消耗品/材料");
    return `
      <h1 class="wiki-h1">🔮 大师护符 &amp; 消耗品图鉴</h1>
      <p class="wiki-lead">护符仅在<strong>大师模式</strong>下由指定 Boss 掉落（穿戴需满足护符等级）；击败 8-5 国王后与女皇交互可获赠橙色极寒结晶（每存档限一件）。</p>

      <h2 class="wiki-h2">护符一览（ID 701 ～ 706）</h2>
      <div class="table-wrap">
        <table class="terraria">
          <thead><tr><th>ID</th><th>护符</th><th>等级</th><th>基础属性与固定绿色特性</th><th>基础价</th><th>标签</th></tr></thead>
          <tbody>${amulets.map(itemRowHtml).join("")}</tbody>
        </table>
      </div>

      <h2 class="wiki-h2">药水、经验书与等级突破道具</h2>
      <div class="notice-box">
        <strong>药水三合一规则：</strong>快捷栏选择较高档药水时，同类低档药水每 3 瓶消耗 <strong>40 金币</strong> 自动合成为 1 瓶高一档药水；商店 12 瓶批量购买享 <strong>9 折</strong>。
      </div>
      <div class="table-wrap">
        <table class="terraria">
          <thead><tr><th>ID</th><th>道具</th><th>等级</th><th>效果 / 说明</th><th>售价</th><th>标签</th></tr></thead>
          <tbody>${consumables.map(itemRowHtml).join("")}</tbody>
        </table>
      </div>
    `;
  }

  function renderBossesPage() {
    const br = state.bossBranch;
    const df = state.bossDiff;
    const dm = DIFF_META[df];
    const filtered = BOSSES.filter((b) => b.branches.includes(br));

    return `
      <h1 class="wiki-h1">👹 首领图鉴（Boss Wiki）</h1>
      <p class="wiki-lead">仅划分<strong>「主线首领」</strong>与<strong>「狼族血脉」</strong>两个独立数值分支；切换难度即可实时对比三难度生命、伤害、冷却与核心骗招机制。</p>

      <div class="boss-controls">
        <div class="branch-tabs">
          <span style="font-size:12.5px;color:var(--text-muted);font-weight:600">路线分支：</span>
          <button class="branch-btn ${br === "main" ? "active" : ""}" data-boss-branch="main">🧭 主线首领（常规路线）</button>
          <button class="branch-btn ${br === "bloodline" ? "active" : ""}" data-boss-branch="bloodline">🐺 狼族血脉（+18/-7/-15级 &amp; 血月狼王）</button>
        </div>
        <div class="diff-tabs">
          <span style="font-size:12.5px;color:var(--text-muted);font-weight:600">难度系数：</span>
          ${["normal", "expert", "master"]
            .map(
              (k) =>
                `<button class="diff-btn ${k} ${df === k ? "active" : ""}" data-boss-diff="${k}">${DIFF_META[k].label}</button>`
            )
            .join("")}
        </div>
        <div class="diff-banner ${df}">
          <strong>${dm.label}（${dm.sub}）：</strong>${dm.banner}
        </div>
      </div>

      <div class="boss-grid">
        ${filtered
          .map((b) => {
            const encs = getBossEncounters(b, br);
            const bData = encs[0];
            const hpVal = bData.hp[df];
            const defRed = (bData.def * dm.defFactor).toFixed(2).replace(/\.?0+$/, "");
            return `
              <div class="boss-card ${state.infoboxKind === "boss" && state.selectedBossId === b.id ? "selected-boss" : ""}" data-boss-id="${b.id}">
                <div class="boss-card-top">
                  <img class="boss-avatar" src="${b.portrait}" alt="${b.name}" style="border-color:${dm.color}" />
                  <div style="min-width:0">
                    <div style="font-size:16px;font-weight:700">${b.name} <small style="color:var(--text-muted)">${encs.map((e) => `Lv.${e.level}`).join(" / ")}</small></div>
                    <div style="font-size:12px;color:var(--text-muted)">${encs.map((e) => e.stage).join(" ｜ ")}</div>
                    <div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px">
                      <span class="tag" style="border-color:${dm.color};color:${dm.color}">HP ${hpVal.toLocaleString()}</span>
                      <span class="tag">防 ${bData.def} (减伤${defRed})</span>
                    </div>
                  </div>
                </div>
                ${
                  encs.length > 1
                    ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">
                        ${encs
                          .map(
                            (e, idx) =>
                              `<button class="pill-btn" data-pick-boss-enc="${b.id}:${idx}" style="font-size:11px;padding:1px 7px">查看 Lv.${e.level} 数值</button>`
                          )
                          .join("")}
                       </div>`
                    : ""
                }
                <div style="font-size:12.5px;margin-bottom:4px"><strong>机制：</strong>${b.mechanics[0] || ""}</div>
                ${b.tips ? `<div class="tips-box"><strong>💡 实战/骗招：</strong>${b.tips}</div>` : ""}
                <div class="boss-skill-pills">
                  ${bData.skills
                    .map((s) => {
                      const d = s.damage ? s.damage[df] : 0;
                      const cd = s.cooldown ? s.cooldown[df] : 0;
                      return `<span class="boss-skill-pill">${s.name}${d ? ` <b>${d}</b>` : ""}${cd ? ` <small>(${cd}s)</small>` : ""}</span>`;
                    })
                    .join("")}
                </div>
              </div>`;
          })
          .join("")}
      </div>
    `;
  }

  function renderProgressionPage() {
    return `
      <h1 class="wiki-h1">📈 阶段开荒配装攻略（绿装基准）</h1>
      <p class="wiki-lead">参考 Terraria Wiki 职业配装指南（Class Setups），按 Boss 门槛分段，统计绿装 100% 基础模板＋20% 优先绿词条的理论面板。</p>

      <div class="notice-box info">
        <strong>路线说明：</strong>本页仅包含<strong>常规主线</strong>（共 10 个阶段）。<strong>血月狼王与真·饿狼套装</strong>属于「狼族血脉」特性专属路线，请前往左侧导航的 <a href="#bloodline" id="jumpBloodline">🐺 狼族血脉攻略</a> 查看。<br>
        <strong>统计口径：</strong>不含蓝紫词条、附魔、护符与暴击。绿词条优先级为 <code>防御 &gt; 攻击 &gt; 生命 &gt; 魔法</code>（仅在装备已有基础词条中选择）。
      </div>

      ${DATA.progression
        .map(
          (st) => `
          <h2 class="wiki-h2">${st.stage} <span class="tag">${st.cap}</span></h2>
          <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px"><strong>阶段解锁：</strong>${st.unlocked}</div>
          <div class="table-wrap">
            <table class="terraria">
              <thead>
                <tr><th>配装方案</th><th>推荐武器</th><th>攻击（剑/杖）</th><th>防御（剑/杖）</th><th>生命</th><th>魔法</th><th>配装要点</th></tr>
              </thead>
              <tbody>
                ${st.builds
                  .map(
                    (b) => `
                  <tr>
                    <td><strong>${b.setup}</strong></td>
                    <td>${b.weapon}</td>
                    <td><code>${b.atk}</code></td>
                    <td><code>${b.def}</code></td>
                    <td>${b.hp}</td>
                    <td>${b.mp}</td>
                    <td>${b.note}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
        )
        .join("")}
    `;
  }

  function renderBloodlinePage() {
    const trueWolfPieces = [229, 329, 429, 529, 629].map((id) => ITEMS_BY_ID[id]).filter(Boolean);
    return `
      <h1 class="wiki-h1">🐺 狼族血脉专属攻略（进阶挑战路线）</h1>
      <p class="wiki-lead">编号 23 黄色特殊特性（0 点，仅专家/大师难度可选）。开启后将重构章节推进顺序、怪物与装备等级，并解锁血月 II 阶段与血月狼王芬加尔。</p>

      <div class="notice-box">
        <strong>开局特性效果：</strong><br>
        1. <strong>全套 1 级饿狼装备（白装，直接穿戴）：</strong>铠甲 34魔/6防、护腿 48血/4防、长靴 3防/1.365%闪避、指环 20魔/3攻、项链 31血/3攻；五件齐套直接激活饿狼套装（生命 &lt;1/3 时吸血 7%、暴击 +20%）。<br>
        2. <strong>赠送血泪 ×1：</strong>每个角色开局发放 1 个血泪，可在满月场景手动召唤血月（持续 5 分钟）。
      </div>

      <h2 class="wiki-h2">1. 全新章节顺序与等级偏移</h2>
      <div class="set-card">
        <p style="margin:0 0 8px"><strong>推进路线：</strong><code>林外草原</code> → <code>月光丛林</code> → <code>冰风峡谷</code> → <code>银月回廊</code> → <code>哥布林王国</code> → 通关哥布林后<strong>同时开启「龙之息」与「影月城」</strong> → 通关龙之息后开启<strong>「帝国遗迹」</strong>。</p>
        <p style="margin:0 0 8px;color:var(--q-3-text)"><strong>注意：废弃都市道路封锁（不开放）。</strong></p>
        <div class="table-wrap">
          <table class="terraria">
            <thead><tr><th>影响对象</th><th>等级偏移</th><th>实际效果说明</th></tr></thead>
            <tbody>
              <tr><td>龙之息怪物</td><td><strong>0（常规）</strong></td><td>包含龙之息普通怪、精英及火龙/骨龙，与常规主线一致</td></tr>
              <tr><td>哥布林王国怪物</td><td><strong>-7 级</strong></td><td>包含哥布林王国普通怪、索芬及哥布林国王</td></tr>
              <tr><td>帝国遗迹怪物</td><td><strong>+18 级</strong></td><td>对应原帝国遗迹后期高强度挑战</td></tr>
              <tr><td>炎龙套装、龙杀者 / 赤·炎、化魔龙刃 / 杖</td><td><strong>0（常规）</strong></td><td>保持常规等级与属性（炎龙套 Lv36～43，龙杀者/赤·炎 Lv38，化魔 Lv45）</td></tr>
              <tr><td>玄冰套装、黑刀·鬼杀 / 灵·灭</td><td><strong>-15 级</strong></td><td>玄冰套变为 Lv31～40，鬼杀 / 灵灭 Lv40（基础面板同步重算）</td></tr>
              <tr><td>世界树套装</td><td><strong>+18 级</strong></td><td>世界树套变为 Lv41～53（防具 Lv41～50，击败火龙后 50 级上限即可穿戴防具；基础面板同步重算）</td></tr>
              <tr><td>地裂战斧 / 魔魂</td><td><strong>+20 级</strong></td><td>地裂战斧 / 魔魂变为 Lv40（基础面板同步重算）</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <h2 class="wiki-h2">2. 血月 I / II 阶段与血月狼王芬加尔</h2>
      <div class="set-card">
        <ul style="margin:0;padding-left:18px;font-size:13.5px">
          <li><strong>血月 I 阶段：</strong>所有敌人额外 +100% 吸血、+20% 暴击；第 2、5 大关非底关入场 30% 概率出现 <strong>狂化大野猪</strong>（一阶 Lv23，解放兽王后二阶 Lv41）。<strong>击败二阶大野猪后立即进入血月 II 阶段。</strong></li>
          <li><strong>血月 II 阶段（狼族血脉专属）：</strong>所有敌人额外 +200% 吸血、+20% 暴击、+50 防御、+1 移速；击败血月大野猪触发「兽王力量解放」后野猪王变为 Lv29。</li>
          <li><strong>血月狼王芬加尔（Lv40）：</strong>血月 II 阶段期间，第 2、5 大关非底关入场必定出现（每大关一次），掉落 <strong>真·饿狼五件套（Lv35）</strong> 及大师模式下的 <strong>血月护符（703）</strong>。</li>
        </ul>
        <div class="set-pieces" style="margin-top:10px">
          ${trueWolfPieces
            .map(
              (p) => `
            <div class="piece-chip" data-pick-id="${p.id}">
              <div class="item-icon-slot" style="width:24px;height:24px">${renderIconHtml(p, 20)}</div>
              <span>${p.name} <small style="color:var(--text-muted)">Lv.${p.reqLevel}</small></span>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <h2 class="wiki-h2">3. 狼族血脉专属开荒配装节奏</h2>
      <div class="table-wrap">
        <table class="terraria">
          <thead><tr><th>推进阶段</th><th>核心配装</th><th>推荐武器</th><th>打法要点</th></tr></thead>
          <tbody>
            <tr><td><strong>前期（草原 → 峡谷）</strong></td><td>开局 1 级饿狼五件</td><td>商店剑/杖 → 太阳剑/闪电杖</td><td>自带五件吸血+暴击，压血线爆发极高，直接平推至冰风峡谷。</td></tr>
            <tr><td><strong>中期（银月回廊）</strong></td><td>武神3+守护2 / 圣骑士5（血月）</td><td>妖刀-龙光/血祭 → 极寒之剑/寒冰之杖</td><td>击败 Lv34 冰雪女皇拿 33 级冰系专武，准备冲击哥布林王国。</td></tr>
            <tr><td><strong>血月攻坚（II 阶段）</strong></td><td>圣骑士 / 玄冰散件 / 守护2+武神3</td><td>极寒之剑 / 寒冰之杖</td><td>利用开局赠送的血泪开启血月，击败二阶大野猪进入 II 阶段，猎杀 Lv40 狼王刷齐真·饿狼五件套（Lv35）。</td></tr>
            <tr><td><strong>后期（哥布林 → 龙之息/影月/帝国遗迹）</strong></td><td>真·饿狼五件 / 玄冰五件(-15) / 炎龙</td><td>黑刀·鬼杀/灵·灭(Lv40) → 真·妖刀/暗黑杖 → 暗黑泯灭</td><td>哥布林(-7级)通关后双开龙之息与影月城，先刷影月或真·饿狼，击败火龙达 50 级上限后可穿世界树防具（Lv41～50），再挑战 +18 级帝国遗迹。</td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function renderDropsPage() {
    return `
      <h1 class="wiki-h1">🗺️ 关卡掉落 &amp; 摩根指南</h1>
      <p class="wiki-lead">普通装备按怪物等级窗口 <code>[max(1, 怪物等级-10), 怪物等级]</code> 掉落；稀有池按怪物 ID 绑定（套装同样受等级窗口限制，专武不受普通窗口限制）。</p>

      <h2 class="wiki-h2">掉落判定与品质概率</h2>
      <div class="notice-box info">
        <strong>深渊挑战与主线掉落对比：</strong>深渊挑战的装备稀有池、普通装备池、等级突破道具与大师护符掉落与主线<strong>完全一致</strong>；差异在于深渊<strong>从绿色品质中划出 1% 给橙色</strong>（普/专 Boss 为绿29%/蓝50%/紫20%/橙1%，大师 Boss 为绿19%/蓝55%/紫25%/橙1%），且深渊<strong>不触发血月事件，不掉落药水与血泪</strong>。
      </div>
      <div class="table-wrap">
        <table class="terraria">
          <thead><tr><th>出场身份</th><th>判定次数</th><th>装备分支</th><th>药水分支</th><th>装备分池</th><th>普通/专家品质</th><th>大师品质</th></tr></thead>
          <tbody>
            <tr><td>普通怪</td><td>1</td><td>5%</td><td>10%</td><td>稀有75% / 普通25%</td><td>白25% 绿60% 蓝15%</td><td>白25% 绿60% 蓝15%</td></tr>
            <tr><td>精英怪</td><td>1</td><td>100%</td><td>0%</td><td>稀有75% / 普通25%</td><td>白20% 绿60% 蓝15% 紫5%</td><td>白20% 绿60% 蓝15% 紫5%</td></tr>
            <tr><td>Boss</td><td>2（去重）</td><td>100%</td><td>0%</td><td>稀有75% / 普通25%</td><td>绿30% 蓝50% 紫20%</td><td>绿20% 蓝55% 紫25%</td></tr>
          </tbody>
        </table>
      </div>

      <h2 class="wiki-h2">第 1 ～ 9 关稀有掉落总表</h2>
      ${DATA.morganPages
        .map(
          ([mapName, rows]) => `
          <h3 style="margin:16px 0 6px;font-size:15.5px">📍 ${mapName}</h3>
          <div class="table-wrap">
            <table class="terraria">
              <thead><tr><th style="width:160px">Boss / 精英</th><th>稀有装备池</th><th style="width:200px">等级突破道具</th></tr></thead>
              <tbody>
                ${rows
                  .map(
                    ([boss, eq, bt]) => `
                  <tr>
                    <td><strong>${boss}</strong></td>
                    <td>${eq}</td>
                    <td>${bt}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`
        )
        .join("")}
    `;
  }

  function renderMechanicsPage() {
    return `
      <h1 class="wiki-h1">🔥 战斗状态与词条公式百科</h1>
      <p class="wiki-lead">汇总游戏内的异常状态抵消、血月阶段、武器防具成长种子公式与商店定价规则。</p>

      <h2 class="wiki-h2">三大战斗状态（狂化 · 冰镇 · 灼烧）</h2>
      <div class="set-card">
        <ul style="margin:0;padding-left:18px;font-size:13.5px">
          <li><strong>狂化：</strong>兽王、饿狼套装及索万、索芬为 II；真·饿狼套装及狼王为 III；血月分为 I/II。同系可叠加升格，寒意更胜时血雾散去。</li>
          <li><strong>冰镇：</strong>每层减速 <strong>15%</strong>、闪避降低 <strong>5%</strong>，独立持续 3 秒（最高 4 层）。冰镇层数达到狂化等级时抑制狂化；冰火相遇逐层抵消。</li>
          <li><strong>灼烧：</strong>龙焰每层每秒造成 <strong>30% 攻击力</strong>无视防御伤害，持续 3 秒（基础上限 3 层，炎龙+化魔武器可达 4 层）。女皇与火龙免疫冰镇与灼烧效果，但层数仍可抵抗狂化。</li>
          <li><strong>吸血预算：</strong>所有吸血来源（血月护符、饿狼、真·饿狼、战神变身）共用每秒吸血上限：任意连续 26 帧内合计回复不超过最大生命值的 <strong>3.3%</strong>。</li>
        </ul>
      </div>

      <h2 class="wiki-h2">装备模板与词条公式</h2>
      <div class="set-card">
        <ul style="margin:0;padding-left:18px;font-size:13.5px">
          <li><strong>生成浮动：</strong>前两条基础属性各自独立按模板 <code>90% ～ 110%</code> 随机浮动（橙色固定 110% 满值）。</li>
          <li><strong>蓝色词条上限：</strong>闪避 <code>min(6, round1(R × (0.3 + 0.027L)))%</code>；暴击 <code>min(9, round1(R × (0.45 + 0.0405L)))%</code>（其中 <code>R∈[1,2)</code>，<code>L</code> 为穿戴等级）。</li>
          <li><strong>商店定价公式：</strong>基础模板价 <code>(125 + 4 × L^1.5) × 部位系数 × 来源系数</code>，四舍五入到 10 金币。</li>
          <li><strong>品质价格倍率：</strong>白 ×1（卖 1/2）、绿 ×2（卖 1/3）、蓝 ×4（卖 1/4）、紫 ×8（卖 1/5）、橙 ×16（卖 1/6，不可直购）。</li>
          <li><strong>盲盒概率：</strong>王者盲盒（6,840 金币）与传说盲盒（9,600 金币）池内 7 件等概率，品质概率为白 27.7%、绿 30%、蓝 28%、紫 14%、橙 0.3%（满值升橙）。</li>
        </ul>
      </div>
    `;
  }

  function renderMain() {
    const el = document.getElementById("mainContent");
    if (state.tab === "home") el.innerHTML = renderHome();
    else if (state.tab === "items") el.innerHTML = renderItemsPage(false);
    else if (state.tab === "weapons") el.innerHTML = renderItemsPage(true);
    else if (state.tab === "sets") el.innerHTML = renderSetsPage();
    else if (state.tab === "amulets") el.innerHTML = renderAmuletsPage();
    else if (state.tab === "bosses") el.innerHTML = renderBossesPage();
    else if (state.tab === "progression") el.innerHTML = renderProgressionPage();
    else if (state.tab === "bloodline") el.innerHTML = renderBloodlinePage();
    else if (state.tab === "drops") el.innerHTML = renderDropsPage();
    else if (state.tab === "mechanics") el.innerHTML = renderMechanicsPage();

    bindTableRows(el);

    el.querySelectorAll(".portal-card[data-go]").forEach((card) => {
      card.addEventListener("click", () => switchTab(card.dataset.go));
    });
    const jb = el.querySelector("#jumpBloodline");
    if (jb) {
      jb.addEventListener("click", (e) => {
        e.preventDefault();
        switchTab("bloodline");
      });
    }
    el.querySelectorAll("[data-boss-branch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bossBranch = btn.dataset.bossBranch;
        state.selectedEncounterIdx = 0;
        renderMain();
        if (state.infoboxKind === "boss") renderInfobox();
      });
    });
    el.querySelectorAll("[data-pick-boss-enc]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const [bid, eidx] = btn.dataset.pickBossEnc.split(":").map(Number);
        selectBoss(bid, eidx);
      });
    });
    el.querySelectorAll("[data-boss-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bossDiff = btn.dataset.bossDiff;
        renderMain();
        if (state.infoboxKind === "boss") renderInfobox();
      });
    });
    el.querySelectorAll(".boss-card[data-boss-id]").forEach((card) => {
      card.addEventListener("click", () => selectBoss(Number(card.dataset.bossId)));
    });
    el.querySelectorAll(".pill-btn[data-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filterSlot = btn.dataset.slot;
        renderMain();
      });
    });
    const sf = el.querySelector("#sourceFilter");
    if (sf) {
      sf.addEventListener("change", () => {
        state.filterSource = sf.value;
        renderMain();
      });
    }
    const lf = el.querySelector("#localFilter");
    if (lf) {
      lf.addEventListener("input", () => {
        state.filterText = lf.value.trim();
        renderMain();
        const nextInput = el.querySelector("#localFilter");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }
    el.querySelectorAll("th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sort;
        if (state.sortKey === key) state.sortDir *= -1;
        else {
          state.sortKey = key;
          state.sortDir = 1;
        }
        renderMain();
      });
    });
    el.querySelectorAll(".sim-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        state.sim[sel.dataset.slot] = Number(sel.value);
        renderMain();
      });
    });
  }

  function switchTab(tab) {
    state.tab = tab;
    state.filterSlot = "全部";
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    document.getElementById("sidebar").classList.remove("open");
    renderMain();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // 全局搜索
  function initSearch() {
    const input = document.getElementById("globalSearch");
    const drop = document.getElementById("searchDropdown");

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== input && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        input.focus();
      }
      if (e.key === "Escape") drop.classList.add("hidden");
    });

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        drop.classList.add("hidden");
        return;
      }
      const itemHits = ITEMS.filter((it) =>
        `${it.id} ${it.name} ${it.slot} ${it.greenTrait || ""} ${it.sources.join(" ")}`.toLowerCase().includes(q)
      ).slice(0, 8);
      const bossHits = BOSSES.filter((b) =>
        `${b.name} ${b.mainEncounters.map((e) => e.stage + e.skills.map((s) => s.name).join(" ")).join(" ")}`.toLowerCase().includes(q)
      ).slice(0, 4);

      if (!itemHits.length && !bossHits.length) {
        drop.innerHTML = `<div class="search-result-item" style="color:var(--text-muted)">未找到匹配的装备、Boss 或词条</div>`;
      } else {
        drop.innerHTML =
          bossHits
            .map((b) => {
              const encs = getBossEncounters(b, state.bossBranch);
              return `
          <div class="search-result-item" data-pick-boss="${b.id}">
            <img src="${b.portrait}" alt="${b.name}" style="width:26px;height:26px;border-radius:4px;object-fit:contain;background:var(--bg-slot)" />
            <strong>👹 ${b.name}</strong>
            <span class="search-result-meta">${encs.map((e) => `${e.stage} Lv.${e.level}`).join(" / ")}</span>
          </div>`;
            })
            .join("") +
          itemHits
            .map(
              (it) => `
          <div class="search-result-item" data-pick="${it.id}">
            <div class="item-icon-slot" style="width:26px;height:26px">${renderIconHtml(it, 20)}</div>
            <strong>${it.name}</strong>
            <span class="search-result-meta">${it.slot} · Lv.${it.reqLevel}</span>
          </div>`
            )
            .join("");
      }
      drop.classList.remove("hidden");
      drop.querySelectorAll("[data-pick-boss]").forEach((row) => {
        row.addEventListener("click", () => {
          selectBoss(Number(row.dataset.pickBoss));
          drop.classList.add("hidden");
        });
      });
      drop.querySelectorAll("[data-pick]").forEach((row) => {
        row.addEventListener("click", () => {
          selectItem(Number(row.dataset.pick));
          drop.classList.add("hidden");
        });
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box")) drop.classList.add("hidden");
    });
  }

  function initThemeAndNav() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    document.getElementById("infoboxBackdrop").addEventListener("click", () => {
      document.getElementById("infoboxPanel").classList.remove("open");
      document.getElementById("infoboxBackdrop").classList.add("hidden");
    });

    const toggle = document.getElementById("themeToggle");
    toggle.addEventListener("click", () => {
      const html = document.documentElement;
      const next = html.dataset.theme === "forest" ? "dungeon" : "forest";
      html.dataset.theme = next;
      document.getElementById("themeIcon").textContent = next === "forest" ? "🌙" : "🌿";
      document.getElementById("themeLabel").textContent = next === "forest" ? "暗夜模式" : "羊皮纸模式";
    });
  }

  document.getElementById("badgeAll").textContent = String(ITEMS.length);
  initThemeAndNav();
  initSearch();
  renderMain();
  renderInfobox();
})();
