/**
 * @name SATANET-FARM
 * @version 1.1.1
 * @description Accepting and completing tasks
 * @author Satanet
 * @updateUrl https://raw.githubusercontent.com/FarmerSatanet/orbs/refs/heads/main/SATANET-FARM.plugin.js
 */

/*
 * Original script:
 * https://gist.github.com/aamiaa/204cd9d42013ded9faf646fae7f89fbb
 */

module.exports = class SATANET_FARM {


    start() {

        if (this.started)
            return;


        this.started = true;

        BdApi.DOM.addStyle("SatanetFarmStyles", `
            #satanet-topbar-wrapper {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                margin-left: auto;
                margin-right: 4px;
                -webkit-app-region: no-drag !important;
                pointer-events: auto !important;
                position: relative;
                z-index: 9999;
            }

            .satanet-topbar-btn {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                height: 24px;
                padding: 0 8px;
                border-radius: 4px;
                font-family: var(--font-primary, sans-serif);
                font-size: 12px;
                font-weight: 600;
                color: var(--interactive-normal, #b5bac1);
                background: transparent;
                cursor: pointer !important;
                user-select: none;
                -webkit-app-region: no-drag !important;
                pointer-events: auto !important;
                transition: color 0.15s ease, background-color 0.15s ease, opacity 0.15s ease;
            }

            #satanet-topbar-claim {
                order: 1;
            }

            #satanet-topbar-uncompleted {
                order: 2;
            }

            .satanet-topbar-btn:hover {
                color: var(--interactive-active, #ffffff);
                background: var(--background-modifier-hover, rgba(255, 255, 255, 0.08));
            }

            #satanet-topbar-uncompleted:hover,
            .satanet-topbar-btn.pending-btn:hover {
                color: #ffffff !important;
                background: rgba(88, 101, 242, 0.2) !important;
            }

            .satanet-topbar-btn.pending-btn {
                color: #7983f5;
                background: transparent;
            }

            .satanet-topbar-btn.claimable {
                color: var(--status-warning, #f0b232);
                background: transparent;
            }

            .satanet-topbar-btn.claimable:hover {
                color: #ffca43 !important;
                background: rgba(240, 178, 50, 0.2) !important;
            }

            /* Claim Modal Styles */
            #satanet-claim-modal-backdrop {
                position: fixed;
                top: 0; left: 0; right: 0; bottom: 0;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(4px);
                z-index: 998;
                display: flex;
                align-items: center;
                justify-content: center;
                animation: satanetFadeIn 0.2s ease;
            }

            #satanet-claim-modal {
                background: #2b2d32;
                border: 1px solid rgba(255, 255, 255, 0.12);
                border-radius: 16px;
                width: 440px;
                max-width: 90vw;
                max-height: 85vh;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.8);
                display: flex;
                flex-direction: column;
                overflow: hidden;
                color: #f2f3f5;
                font-family: var(--font-primary, sans-serif);
                animation: satanetPopIn 0.2s cubic-bezier(0.18, 0.89, 0.32, 1.28);
            }

            @keyframes satanetFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes satanetPopIn {
                from { opacity: 0; transform: scale(0.92); }
                to { opacity: 1; transform: scale(1); }
            }

            .satanet-modal-header {
                padding: 16px 20px;
                background: #1e1f22;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            }

            .satanet-modal-title {
                font-size: 16px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 8px;
                color: #f2f3f5;
            }

            .satanet-modal-close {
                background: transparent;
                border: none;
                color: #b5bac1;
                font-size: 18px;
                cursor: pointer;
                padding: 4px 8px;
                border-radius: 6px;
                transition: background 0.15s, color 0.15s;
            }

            .satanet-modal-close:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #ffffff;
            }

            .satanet-modal-body {
                padding: 16px 20px;
                overflow-y: auto;
                max-height: 380px;
                display: flex;
                flex-direction: column;
                gap: 12px;
            }

            .satanet-claim-card {
                background: #111214;
                border: 1px solid rgba(255, 255, 255, 0.06);
                border-radius: 12px;
                padding: 14px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
            }

            .satanet-claim-info {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }

            .satanet-claim-name {
                font-size: 14px;
                font-weight: 700;
                color: #ffffff;
            }

            .satanet-claim-reward {
                font-size: 12px;
                color: #f0b232;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .satanet-claim-btn {
                background: #23a55a;
                color: #ffffff;
                border: none;
                border-radius: 8px;
                padding: 8px 14px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                transition: background 0.15s, transform 0.1s;
                white-space: nowrap;
            }

            .satanet-claim-btn:hover {
                background: #1d894a;
                transform: scale(1.03);
            }

            .satanet-claim-btn:disabled {
                background: #35363c;
                color: #80848e;
                cursor: default;
                transform: none;
            }

            .satanet-modal-footer {
                padding: 14px 20px;
                background: #1e1f22;
                border-top: 1px solid rgba(255, 255, 255, 0.08);
                display: flex;
                justify-content: flex-end;
                gap: 10px;
            }

            .satanet-claim-all-btn {
                background: #5865f2;
                color: #ffffff;
                border: none;
                border-radius: 8px;
                padding: 10px 18px;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                transition: background 0.15s, transform 0.1s;
                width: 100%;
            }

            .satanet-claim-all-btn:hover {
                background: #4752c4;
            }
        `);

        this.lastQuestData = null;

        // Fetch uncompleted quests immediately on plugin start and retry as Discord initializes stores
        this.refreshQuests();
        setTimeout(() => this.refreshQuests(), 1000);
        setTimeout(() => this.refreshQuests(), 3000);
        setTimeout(() => this.refreshQuests(), 7000);

        // Refresh quests count every 30 seconds
        this.questTimer = setInterval(() => {
            this.refreshQuests();
        }, 30000);

        this.interval = setInterval(() => {

            this.addButton();
            this.checkNativeRewardModal();

            if (document.getElementById("satanet-claim-modal")) {
                this.updateClaimModalRealtime();
            }

            const isQuestsPage = window.location.pathname.includes("/quests") || window.location.pathname.includes("/quest-home");
            if (isQuestsPage) {
                const hasDomArticles = document.querySelectorAll("article[id^='quest-tile-'], article.questTile__60f82").length > 0;
                if (hasDomArticles) {
                    const domData = this.countQuestsFromDOM();
                    if (this.lastQuestData) {
                        this.lastQuestData = {
                            uncompleted: Math.max(domData.uncompleted, this.lastQuestData.uncompleted || 0),
                            claimable: Math.max(domData.claimable, this.lastQuestData.claimable || 0)
                        };
                    } else {
                        this.lastQuestData = domData;
                    }
                }
            }

            if (this.lastQuestData !== undefined) {
                this.updateBadgeUI(this.lastQuestData);
            }

        }, 1000);

    }

    checkNativeRewardModal() {
        try {
            const nativeModal = document.querySelector("[data-testid='quest-reward-modal'], .modalContent__23c09, .refWrapper__23c09");
            if (nativeModal && !nativeModal.dataset.sataHandled) {
                nativeModal.dataset.sataHandled = "true";

                setTimeout(async () => {
                    const closeBtn = nativeModal.closest("[role='dialog'], [data-mana-component='modal']")?.querySelector("button[aria-label='Закрыть'], .headerTrailing__8a031 button, .closeButton__23c09") 
                                  || nativeModal.querySelector("button");
                    if (closeBtn) {
                        try { closeBtn.click(); } catch(e) {}
                    }

                    await this.refreshQuests();
                    this.updateClaimModalRealtime();

                    const freshData = await this.fetchUncompletedQuestsCount();
                    if (freshData.claimable === 0) {
                        BdApi.UI.showToast("🎉 Все доступные награды успешно получены!", { type: "success" });
                    }
                }, 1200);
            }
        } catch(e) {}
    }

    async refreshQuests() {
        try {
            // Trigger internal Discord Quests fetch action
            const Dispatcher = BdApi.Webpack.getByKeys("dispatch", "subscribe");
            if (Dispatcher) {
                try { Dispatcher.dispatch({ type: "QUESTS_FETCH_CURRENT_QUESTS" }); } catch(e) {}
            }
            const QuestActions = BdApi.Webpack.getByKeys("fetchQuests", "claimReward") 
                              || BdApi.Webpack.getByKeys("fetchCurrentQuests")
                              || BdApi.Webpack.getModule(m => m?.fetchQuests || m?.fetchCurrentQuests);
            if (QuestActions) {
                try {
                    if (typeof QuestActions.fetchQuests === "function") QuestActions.fetchQuests();
                    if (typeof QuestActions.fetchCurrentQuests === "function") QuestActions.fetchCurrentQuests();
                } catch(e) {}
            }

            const data = await this.fetchUncompletedQuestsCount();
            this.updateBadgeUI(data);
        } catch (e) {
            console.error("[SATANET-FARM] Error refreshing quests:", e);
        }
    }

    countQuestsFromDOM() {
        let uncompleted = 0;
        let claimable = 0;
        try {
            const questContainers = document.querySelectorAll(
                "article[id^='quest-tile-'], article.questTile__60f82"
            );

            const processedElements = new Set();

            questContainers.forEach(el => {
                // Ignore promo hero banner to prevent duplicate counting
                if (el.closest?.("[data-testid='quest-home-hero-banner'], .heroWrapper__955a3")) return;
                if (processedElements.has(el)) return;
                processedElements.add(el);

                const text = el.innerText || "";
                
                // If reward is already claimed -> skip completely
                const isAlreadyClaimed = text.includes("Вы получили эту награду") || text.includes("Награда получена");
                if (isAlreadyClaimed) {
                    return;
                }

                // Check if quest is completed & ready to claim/view reward ("на принятие награды")
                const progressBar = el.querySelector("[role='progressbar']");
                const progressValue = progressBar ? parseInt(progressBar.getAttribute("aria-valuenow") || "0", 10) : null;
                const has100PercentProgress = progressValue === 100 || 
                                             el.querySelector("[aria-label*='выполнено на 100%']") !== null || 
                                             text.includes("выполнено на 100%") || 
                                             text.includes("Задание выполнено на 100%");

                const buttons = [...el.querySelectorAll("button"), ...el.querySelectorAll("[role='button']")];
                const hasClaimOrViewRewardButton = buttons.some(btn => {
                    const btnText = (btn.innerText || btn.getAttribute("aria-label") || "").trim();
                    return btnText.includes("Забрать награду") || 
                           btnText.includes("Получить награду") || 
                           btnText.includes("Просмотреть награду");
                });

                if (has100PercentProgress || hasClaimOrViewRewardButton) {
                    claimable++;
                    return; // DO NOT COUNT IN RED UNCOMPLETED BADGE
                }

                // Uncompleted quest action buttons / indicators
                const hasUncompletedButton = buttons.some(btn => {
                    const btnText = (btn.innerText || btn.getAttribute("aria-label") || "").trim();
                    return btnText.includes("Принять") || 
                           btnText.includes("Начать") ||
                           btnText.includes("Смотреть") ||
                           btnText.includes("Посмотреть") ||
                           btnText.includes("Установить") ||
                           btnText.includes("Подробнее") ||
                           btnText.includes("Купить") ||
                           btnText.includes("Играть") ||
                           btnText.includes("Просмотреть задание") ||
                           btnText.includes("выберите платформу");
                });

                if (hasUncompletedButton || text.includes("Задание «")) {
                    uncompleted++;
                }
            });
        } catch(e) {}
        return { uncompleted, claimable };
    }

    countQuestsFromWebpack() {
        try {
            const QuestsStore = BdApi.Webpack.getByKeys("getQuests") 
                             || BdApi.Webpack.getByKeys("claimedQuests")
                             || BdApi.Webpack.getStore("QuestsStore") 
                             || BdApi.Webpack.getStore("QuestStore");
            
            let quests = [];
            if (QuestsStore) {
                if (QuestsStore.quests instanceof Map) {
                    quests = Array.from(QuestsStore.quests.values());
                } else if (typeof QuestsStore.getQuests === "function") {
                    const res = QuestsStore.getQuests();
                    if (res instanceof Map) quests = Array.from(res.values());
                    else if (Array.isArray(res)) quests = res;
                    else if (res && typeof res === "object") quests = Object.values(res);
                }
                if (quests.length === 0 && QuestsStore.quests) {
                    if (Array.isArray(QuestsStore.quests)) quests = QuestsStore.quests;
                    else if (typeof QuestsStore.quests === "object") quests = Object.values(QuestsStore.quests);
                }
            }

            const now = new Date();
            let uncompleted = 0;
            let claimable = 0;

            quests.forEach(q => {
                if (!q) return;

                const userStatus = (QuestsStore && typeof QuestsStore.getQuestUserStatus === "function" ? QuestsStore.getQuestUserStatus(q.id) : null) || q.userStatus || q.user_status;
                const completedAt = userStatus?.completedAt || userStatus?.completed_at;
                const claimedAt = userStatus?.claimedAt || userStatus?.claimed_at;

                if (claimedAt) {
                    return; // Already claimed reward -> skip
                }

                let isCompleted = !!completedAt;
                if (!isCompleted && userStatus?.progress && typeof userStatus.progress === "object") {
                    const entries = Object.values(userStatus.progress);
                    isCompleted = entries.some(p => p && (p.percent >= 1 || (p.value && p.target && p.value >= p.target)));
                }

                if (isCompleted) {
                    claimable++;
                    return; // Earned reward ready to claim!
                }

                // Check expiration only for uncompleted quests
                const expiresAt = q.config?.expiresAt || q.config?.expires_at || q.expiresAt || q.expires_at;
                if (expiresAt && new Date(expiresAt) <= now) return;

                uncompleted++;
            });

            return { uncompleted, claimable };
        } catch(e) {
            return { uncompleted: 0, claimable: 0 };
        }
    }

    async countQuestsFromAPI() {
        try {
            const TokenStore = BdApi.Webpack.getStore("TokenStore");
            const token = TokenStore?.getToken?.();
            if (!token) return { uncompleted: 0, claimable: 0 };

            const endpoints = [
                "https://discord.com/api/v9/quests/location/1",
                "https://discord.com/api/v9/quests/location/2",
                "https://discord.com/api/v9/quests/open"
            ];

            let allQuests = [];
            for (const url of endpoints) {
                try {
                    const resp = await fetch(url, {
                        headers: { "Authorization": token }
                    });
                    if (resp.ok) {
                        const data = await resp.json();
                        const list = data.quests || data.open_quests || (Array.isArray(data) ? data : []);
                        if (Array.isArray(list)) {
                            allQuests.push(...list);
                        }
                    }
                } catch(e) {}
            }

            const uniqueQuests = [];
            const seenIds = new Set();
            for (const q of allQuests) {
                const id = q.id || q.quest_id;
                if (id && !seenIds.has(id)) {
                    seenIds.add(id);
                    uniqueQuests.push(q);
                }
            }

            const now = new Date();
            let uncompleted = 0;
            let claimable = 0;

            uniqueQuests.forEach(q => {
                if (!q) return;

                const userStatus = q.userStatus || q.user_status;
                const completedAt = userStatus?.completedAt || userStatus?.completed_at;
                const claimedAt = userStatus?.claimedAt || userStatus?.claimed_at;

                if (claimedAt) {
                    return; // Already claimed -> skip
                }

                let isCompleted = !!completedAt;
                if (!isCompleted && userStatus?.progress && typeof userStatus.progress === "object") {
                    const entries = Object.values(userStatus.progress);
                    isCompleted = entries.some(p => p && (p.percent >= 1 || (p.value && p.target && p.value >= p.target)));
                }

                if (isCompleted) {
                    claimable++;
                    return; // Earned reward ready to claim!
                }

                // Check expiration only for uncompleted quests
                const expiresAt = q.config?.expiresAt || q.config?.expires_at || q.expiresAt || q.expires_at;
                if (expiresAt && new Date(expiresAt) <= now) return;

                uncompleted++;
            });
            return { uncompleted, claimable };
        } catch(e) {
            return { uncompleted: 0, claimable: 0 };
        }
    }

    async fetchUncompletedQuestsCount() {
        const wp = this.countQuestsFromWebpack();

        let dom = { uncompleted: 0, claimable: 0 };
        if (window.location.pathname.includes("/quests") || window.location.pathname.includes("/quest-home")) {
            dom = this.countQuestsFromDOM();
        }

        let api = { uncompleted: 0, claimable: 0 };
        if (wp.uncompleted === 0 && wp.claimable === 0 && dom.uncompleted === 0 && dom.claimable === 0) {
            api = await this.countQuestsFromAPI();
        }

        const uncompleted = Math.max(dom.uncompleted, wp.uncompleted, api.uncompleted);
        const claimable = Math.max(dom.claimable, wp.claimable, api.claimable);

        return { uncompleted, claimable };
    }

    updateBadgeUI(data) {
        if (!data) return;
        if (typeof data === "number") {
            data = { uncompleted: data, claimable: 0 };
        }
        this.lastQuestData = data;

        const oldWrapper = document.getElementById("satanet-quests-badge-wrapper");
        if (oldWrapper) oldWrapper.remove();

        const titleEl = document.querySelector(".title_c38106") 
                     || document.querySelector("[class*='title_c38106']");

        const trailing = document.querySelector(".trailing_c38106") 
                      || document.querySelector("[class*='trailing_']") 
                      || document.querySelector(".winButtons_c38106, [class*='winButtons_']")?.parentElement;

        if (!titleEl && !trailing) return;

        let wrapper = document.getElementById("satanet-topbar-wrapper");
        if (!wrapper) {
            wrapper = document.createElement("div");
            wrapper.id = "satanet-topbar-wrapper";
        }

        if (titleEl && titleEl.parentElement) {
            if (wrapper.previousElementSibling !== titleEl) {
                titleEl.parentElement.insertBefore(wrapper, titleEl.nextSibling);
            }
        } else if (trailing) {
            if (wrapper.parentElement !== trailing) {
                trailing.insertBefore(wrapper, trailing.firstChild);
            }
        }

        this._lastRenderedUncompleted = data.uncompleted;
        this._lastRenderedClaimable = data.claimable;

        // Gold badge: Quests ready to claim reward (🎁)
        let claimBtn = document.getElementById("satanet-topbar-claim");
        if (data.claimable > 0) {
            const onGiftClick = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }
                this.navigateToQuestsRoute();
                setTimeout(() => {
                    this.openClaimModal();
                }, 300);
            };

            if (!claimBtn) {
                claimBtn = document.createElement("div");
                claimBtn.id = "satanet-topbar-claim";
                claimBtn.className = "satanet-topbar-btn claimable";
                wrapper.appendChild(claimBtn);
            }
            claimBtn.onclick = onGiftClick;
            claimBtn.onmouseup = onGiftClick;
            claimBtn.onmousedown = (e) => {
                if (e) e.stopPropagation();
            };
            claimBtn.textContent = `🎁 ${data.claimable}`;
            claimBtn.removeAttribute("title");
            claimBtn.style.display = "inline-flex";
        } else if (claimBtn) {
            claimBtn.style.display = "none";
        }

        // Pending quests button (⏳ / ✅)
        let uncompletedBtn = document.getElementById("satanet-topbar-uncompleted");
        if (!uncompletedBtn) {
            uncompletedBtn = document.createElement("div");
            uncompletedBtn.id = "satanet-topbar-uncompleted";
            uncompletedBtn.className = "satanet-topbar-btn";
            wrapper.appendChild(uncompletedBtn);
        } else if (uncompletedBtn.parentElement !== wrapper) {
            wrapper.appendChild(uncompletedBtn);
        }

        const handleUncompletedClick = (e) => {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            this.navigateToQuestsRoute();
        };

        uncompletedBtn.onclick = handleUncompletedClick;
        uncompletedBtn.onmouseup = handleUncompletedClick;
        uncompletedBtn.onmousedown = (e) => {
            if (e) e.stopPropagation();
        };

        if (data.uncompleted > 0) {
            uncompletedBtn.textContent = `⏳ ${data.uncompleted}`;
            uncompletedBtn.removeAttribute("title");
            uncompletedBtn.className = "satanet-topbar-btn pending-btn";
            uncompletedBtn.style.display = "inline-flex";
        } else {
            uncompletedBtn.textContent = `✅`;
            uncompletedBtn.removeAttribute("title");
            uncompletedBtn.className = "satanet-topbar-btn";
            uncompletedBtn.style.display = "inline-flex";
        }
    }

    closeClaimModal() {
        const backdrop = document.getElementById("satanet-claim-modal-backdrop");
        if (backdrop) backdrop.remove();
        this._closingTimeout = null;
    }

    async updateClaimModalRealtime() {
        const modal = document.getElementById("satanet-claim-modal");
        if (!modal) return;

        const claimableList = await this.getClaimableQuestsList();

        // Immediately update Discord icon badge with fresh claimable count
        const currentUncompleted = this.lastQuestData?.uncompleted || 0;
        this.updateBadgeUI({ uncompleted: currentUncompleted, claimable: claimableList.length });

        const titleEl = modal.querySelector(".satanet-modal-title");
        if (titleEl) {
            const titleCount = claimableList.length > 0 ? ` (${claimableList.length})` : "";
            titleEl.textContent = `🎁 Сбор наград${titleCount}`;
        }

        const body = modal.querySelector("#satanet-modal-body");
        if (!body) return;

        if (claimableList.length === 0) {
            body.innerHTML = `
                <div style="text-align: center; padding: 24px; color: #b5bac1;">
                    <div style="font-size: 32px; margin-bottom: 8px;">🎉</div>
                    <div style="font-weight: 700; color: #ffffff;">Все доступные награды получены!</div>
                </div>
            `;
            if (!this._closingTimeout) {
                this._closingTimeout = setTimeout(() => {
                    this.closeClaimModal();
                }, 1500);
            }
            return;
        }

        const newSig = claimableList.map(item => item.id || item.title).join(",");
        if (body.dataset.sig === newSig) return;
        body.dataset.sig = newSig;

        body.innerHTML = "";

        const totalOrbs = claimableList.reduce((sum, item) => sum + (item.orbCount || 0), 0);
        const orbText = totalOrbs > 0 ? `${totalOrbs} Orbs` : `${claimableList.length} наград(ы)`;

        const summaryBar = document.createElement("div");
        summaryBar.style.cssText = "background: rgba(88, 101, 242, 0.15); border: 1px solid rgba(88, 101, 242, 0.3); border-radius: 8px; padding: 10px 14px; font-weight: 600; font-size: 13px; color: #5865f2; display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;";
        summaryBar.innerHTML = `
            <span>🔮 К получению:</span>
            <span style="font-weight: 800; font-size: 15px; color: #ffffff;">${orbText}</span>
        `;
        body.appendChild(summaryBar);

        claimableList.forEach((q, idx) => {
            const card = document.createElement("div");
            card.className = "satanet-claim-card";
            card.innerHTML = `
                <div class="satanet-claim-info">
                    <div class="satanet-claim-name">${q.title}</div>
                    <div class="satanet-claim-reward">🎁 ${q.rewardName}</div>
                </div>
                <button class="satanet-claim-btn" id="satanet-claim-single-${idx}">Забрать награду</button>
            `;
            body.appendChild(card);

            const btn = card.querySelector(`#satanet-claim-single-${idx}`);
            btn.onclick = () => {
                this.claimSingleQuest(q);
            };
        });
    }

    async openClaimModal() {
        this.closeClaimModal();

        const backdrop = document.createElement("div");
        backdrop.id = "satanet-claim-modal-backdrop";
        backdrop.onclick = (e) => {
            if (e.target === backdrop) this.closeClaimModal();
        };

        const modal = document.createElement("div");
        modal.id = "satanet-claim-modal";
        modal.innerHTML = `
            <div class="satanet-modal-header">
                <div class="satanet-modal-title">🎁 Сбор наград</div>
                <button class="satanet-modal-close" id="satanet-modal-close-btn">✖</button>
            </div>
            <div class="satanet-modal-body" id="satanet-modal-body"></div>
        `;

        backdrop.appendChild(modal);
        document.body.appendChild(backdrop);

        const closeBtn = document.getElementById("satanet-modal-close-btn");
        if (closeBtn) closeBtn.onclick = () => this.closeClaimModal();

        await this.updateClaimModalRealtime();
    }

    navigateToQuestsRoute() {
        try {
            const link = document.querySelector("a[href='/quests']") 
                      || document.querySelector("[data-list-item-id='guildsnav___quests']");
            if (link) {
                link.click();
                return true;
            }
        } catch(e) {}

        try {
            const NavigationUtils = BdApi.Webpack.getByKeys("transitionTo");
            if (NavigationUtils && typeof NavigationUtils.transitionTo === "function") {
                NavigationUtils.transitionTo("/quests");
                return true;
            }
        } catch(e) {}

        try {
            const Router = BdApi.Webpack.getByKeys("push", "replace");
            if (Router && typeof Router.push === "function") {
                Router.push("/quests");
                return true;
            }
        } catch(e) {}

        return false;
    }

    async claimSingleQuest(q) {
        try {
            if (this.lastQuestData && this.lastQuestData.claimable > 0) {
                this.updateBadgeUI({
                    uncompleted: this.lastQuestData.uncompleted || 0,
                    claimable: Math.max(0, this.lastQuestData.claimable - 1)
                });
            }

            if (q.domButton) {
                try {
                    q.domButton.click();
                } catch(e) {}
            }

            this.navigateToQuestsRoute();

            setTimeout(() => {
                this.triggerDomClaim(q.id);
            }, 300);

            setTimeout(() => {
                this.triggerDomClaim(q.id);
            }, 700);

            setTimeout(() => {
                this.triggerDomClaim(q.id);
            }, 1400);

            try {
                const QuestActions = BdApi.Webpack.getByKeys("claimReward")
                                  || BdApi.Webpack.getModule(m => m?.claimReward);
                if (QuestActions && typeof QuestActions.claimReward === "function" && q.id) {
                    QuestActions.claimReward(q.id, 0);
                }
            } catch(e) {}

            if (q.id) {
                const TokenStore = BdApi.Webpack.getStore("TokenStore");
                const token = TokenStore?.getToken?.();
                if (token) {
                    await fetch(`https://discord.com/api/v9/quests/${q.id}/claim`, {
                        method: "POST",
                        headers: {
                            "Authorization": token,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ platform: 0 })
                    }).catch(() => {});
                }
            }
        } catch(e) {}
    }

    triggerDomClaim(questId, fallbackBtn = null) {
        try {
            if (fallbackBtn) {
                fallbackBtn.click();
                return;
            }
            const tile = questId ? document.getElementById(`quest-tile-${questId}`) : null;
            if (tile) {
                tile.scrollIntoView({ behavior: "smooth", block: "center" });
                const buttons = [...tile.querySelectorAll("button"), ...tile.querySelectorAll("[role='button']")];
                const claimBtn = buttons.find(btn => {
                    const btnText = (btn.innerText || btn.getAttribute("aria-label") || "").trim();
                    return btnText.includes("Получить награду") || btnText.includes("Забрать награду") || btnText.includes("Просмотреть награду");
                });
                if (claimBtn) {
                    claimBtn.click();
                    return;
                }
            }
            
            const allClaimBtns = [...document.querySelectorAll("button"), ...document.querySelectorAll("[role='button']")].filter(btn => {
                const txt = (btn.innerText || btn.getAttribute("aria-label") || "").trim();
                return txt.includes("Получить награду") || txt.includes("Забрать награду");
            });
            if (allClaimBtns.length > 0) {
                allClaimBtns[0].click();
            }
        } catch(e) {}
    }

    parseQuestRewardInfo(q, el) {
        let title = "Задание Discord";
        let rewardName = "Награда";
        let orbCount = 0;

        // 1. Parse Webpack quest object if available
        if (q) {
            title = (q.config?.messages?.questName || q.config?.messages?.gameTitle || "Задание Discord").replace(/^Задание «|»$/g, "");
            
            const rewards = q.config?.rewardsConfig?.rewards || q.config?.rewards_config?.rewards;
            if (Array.isArray(rewards) && rewards.length > 0) {
                for (const r of rewards) {
                    if (r?.orbQuantity || r?.orb_quantity) {
                        orbCount = r.orbQuantity || r.orb_quantity;
                    }
                    const rName = r?.messages?.nameWithSubtext || r?.messages?.name || r?.messages?.title;
                    if (rName) {
                        rewardName = rName;
                    }
                }
            }

            if ((!rewardName || rewardName === "Награда") && q.config?.messages?.rewardTitle) {
                rewardName = q.config.messages.rewardTitle;
            }
        }

        // 2. Parse DOM element if available
        if (el) {
            const titleEl = el.querySelector("h2, .questName__956c6");
            if (titleEl) {
                title = titleEl.innerText.trim().replace(/^Задание «|»$/g, "");
            }
            const fullDomText = el.innerText || "";
            const headerEl = el.querySelector(".header__956c6, .rewardDescriptionContainer__956c6, .subtitleRow__956c6");
            if (headerEl) {
                const headerText = headerEl.innerText.trim();
                const match = headerText.match(/«([^»]+)»/);
                if (match && match[1]) {
                    rewardName = match[1].trim();
                } else if (!rewardName || rewardName === "Награда") {
                    rewardName = headerText.replace(/Получить награду «?|»?/g, "").trim() || "Награда";
                }
            }

            const domOrbMatch = fullDomText.match(/(\d+)\s*Orbs?/i);
            if (domOrbMatch && domOrbMatch[1]) {
                orbCount = parseInt(domOrbMatch[1], 10);
            }
        }

        // 3. Fallback extraction of Orbs quantity from rewardName string
        if (orbCount === 0 && rewardName) {
            const match = rewardName.match(/(\d+)\s*Orbs?/i);
            if (match && match[1]) {
                orbCount = parseInt(match[1], 10);
            }
        }

        // Format Orbs reward name cleanly
        if (orbCount > 0) {
            if (!rewardName.toLowerCase().includes("orbs") || rewardName.trim().toLowerCase() === title.trim().toLowerCase()) {
                rewardName = `${orbCount} Orbs`;
            }
        }

        if (!rewardName || rewardName.trim().toLowerCase() === title.trim().toLowerCase() || rewardName === "Награда") {
            rewardName = orbCount > 0 ? `${orbCount} Orbs` : "Награда за задание";
        }

        return { title, rewardName, orbCount };
    }

    async getClaimableQuestsList() {
        const list = [];
        const seenIds = new Set();

        try {
            const questContainers = document.querySelectorAll("article[id^='quest-tile-'], article.questTile__60f82");
            questContainers.forEach(el => {
                const text = el.innerText || "";
                const isAlreadyClaimed = text.includes("Вы получили эту награду") || text.includes("Награда получена");
                if (isAlreadyClaimed) return;

                const has100Percent = el.querySelector("[aria-label*='выполнено на 100%']") !== null || text.includes("Задание выполнено на 100%");
                const buttons = [...el.querySelectorAll("button"), ...el.querySelectorAll("[role='button']")];
                const claimBtn = buttons.find(btn => {
                    const btnText = (btn.innerText || btn.getAttribute("aria-label") || "").trim();
                    return btnText.includes("Забрать награду") || btnText.includes("Получить награду") || btnText.includes("Просмотреть награду");
                });

                if (has100Percent || claimBtn) {
                    const idMatch = el.id ? el.id.replace("quest-tile-", "") : null;
                    const QuestsStore = BdApi.Webpack.getByKeys("getQuests");
                    const qObj = idMatch && QuestsStore?.quests instanceof Map ? QuestsStore.quests.get(idMatch) : null;
                    
                    const info = this.parseQuestRewardInfo(qObj, el);

                    if (idMatch) seenIds.add(idMatch);
                    list.push({
                        id: idMatch,
                        title: info.title,
                        rewardName: info.rewardName,
                        orbCount: info.orbCount,
                        domButton: claimBtn,
                        claimed: false
                    });
                }
            });
        } catch(e) {}

        try {
            const QuestsStore = BdApi.Webpack.getByKeys("getQuests")
                             || BdApi.Webpack.getByKeys("claimedQuests")
                             || BdApi.Webpack.getStore("QuestsStore") 
                             || BdApi.Webpack.getStore("QuestStore");
            let quests = [];
            if (QuestsStore) {
                if (QuestsStore.quests instanceof Map) {
                    quests = Array.from(QuestsStore.quests.values());
                } else if (typeof QuestsStore.getQuests === "function") {
                    const res = QuestsStore.getQuests();
                    if (res instanceof Map) quests = Array.from(res.values());
                    else if (Array.isArray(res)) quests = res;
                    else if (res && typeof res === "object") quests = Object.values(res);
                }
            }
            quests.forEach(q => {
                if (!q) return;
                const id = q.id || q.quest_id;
                if (id && seenIds.has(id)) return;

                const userStatus = (QuestsStore && typeof QuestsStore.getQuestUserStatus === "function" ? QuestsStore.getQuestUserStatus(id) : null) || q.userStatus || q.user_status;
                const completedAt = userStatus?.completedAt || userStatus?.completed_at;
                const claimedAt = userStatus?.claimedAt || userStatus?.claimed_at;

                let isCompleted = !!completedAt;
                if (!isCompleted && userStatus?.progress && typeof userStatus.progress === "object") {
                    const entries = Object.values(userStatus.progress);
                    isCompleted = entries.some(p => p && (p.percent >= 1 || (p.value && p.target && p.value >= p.target)));
                }

                if (isCompleted && !claimedAt) {
                    seenIds.add(id);
                    const domTile = document.getElementById(`quest-tile-${id}`);
                    const info = this.parseQuestRewardInfo(q, domTile);

                    list.push({
                        id: id,
                        title: info.title,
                        rewardName: info.rewardName,
                        orbCount: info.orbCount,
                        domButton: null,
                        claimed: false
                    });
                }
            });
        } catch(e) {}

        return list;
    }





    addButton() {
        if (document.getElementById("satanet-start-button"))
            return;

        const heading = [...document.querySelectorAll("h2")].find(x => x.textContent.includes("Доступные задания"));
        if (!heading)
            return;

        const controls = heading.parentElement?.querySelector(".headingControls__57454");
        if (!controls)
            return;




        const button =
            document.createElement(
                "button"
            );



        button.id =
            "satanet-start-button";



        button.className =
            "button_a22cb0 sm_a22cb0 secondary_a22cb0 hasText_a22cb0";



        button.type =
            "button";



        button.innerHTML = `

            <div class="buttonChildrenWrapper_a22cb0">

                <div class="buttonChildren_a22cb0">

                    <span class="lineClamp1__4bd52 text-sm/medium_cf4812">
                        Запуск
                    </span>

                </div>

            </div>

        `;



        button.onclick = () => {


            this.runFarm();


        };



        controls.appendChild(button);


    }







    async runFarm() {


        BdApi.UI.showToast(
            "Принятие заданий...",
            {
                type:"info"
            }
        );



        this.acceptTasks();



        setTimeout(()=>{


            this.selectPlatform();



        },1000);




        setTimeout(()=>{


            BdApi.UI.showToast(
                "Запуск скрипта...",
                {
                    type:"info"
                }
            );



            this.loadGist();



        },4000);



    }









    acceptTasks(){


        const buttons =

            [
                ...document.querySelectorAll("button")
            ]
            .filter(
                btn =>
                    btn.innerText.trim()
                    ===
                    "Принять задание"
            );



        if(!buttons.length)
            return;



        buttons.forEach((btn,index)=>{


            if(!btn.dataset.sataClicked){


                btn.dataset.sataClicked = "true";



                setTimeout(()=>{


                    btn.click();



                    console.log(
                        "[SATANET] Принято задание",
                        index + 1
                    );


                },index * 500);


            }


        });


    }









    selectPlatform(){


        let scrollCount = 0;



        this.platformInterval = setInterval(() => {



            const quests =

                [
                    ...document.querySelectorAll("article")
                ];



            let found = false;



            quests.forEach(quest=>{


                const selector =

                    quest.querySelector(
                        ".platformSelectorPrimary__960ef"
                    );



                if(!selector)
                    return;



                if(
                    !selector.innerText.includes(
                        "Для начала выберите платформу"
                    )
                )
                    return;



                if(selector.dataset.sataPlatform)
                    return;



                found = true;



                selector.dataset.sataPlatform =
                    "true";



                selector.click();




                setTimeout(()=>{



                    const options =

                        [
                            ...document.querySelectorAll(
                                "[role='option']"
                            )
                        ];



                    const pc =

                        options.find(
                            option =>
                                option.innerText.trim()
                                ===
                                "Задание на компьютере"
                        );



                    if(pc){


                        pc.click();



                        console.log(
                            "[SATANET] Выбрано ПК"
                        );



                    }



                },700);



            });





            if(!found){



                window.scrollBy(
                    0,
                    700
                );



                scrollCount++;



                console.log(
                    "[SATANET] Скролл поиска платформы:",
                    scrollCount
                );



            }





            if(scrollCount > 10){



                clearInterval(
                    this.platformInterval
                );



                console.log(
                    "[SATANET] Поиск платформ завершён"
                );



            }




        },1500);



    }


    async loadGist(){


        const gistURL =

        "https://gist.githubusercontent.com/aamiaa/204cd9d42013ded9faf646fae7f89fbb/raw";



        try {



            const response =
                await fetch(gistURL);



            const text =
                await response.text();




            const start =
                text.indexOf(
                    "```js"
                );



            if(start === -1){


                BdApi.UI.showToast(
                    "JS код не найден",
                    {
                        type:"error"
                    }
                );


                return;

            }





            const end =
                text.indexOf(
                    "```",
                    start + 5
                );



            if(end === -1){


                BdApi.UI.showToast(
                    "Конец кода не найден",
                    {
                        type:"error"
                    }
                );


                return;

            }





            const code =

                text.substring(
                    start + 5,
                    end
                )
                .trim();





            BdApi.UI.showToast(
                "Код успешно найден",
                {
                    type:"success"
                }
            );




            this.executeCode(code);



        }


        catch(error){


            console.error(error);



            BdApi.UI.showToast(
                "Ошибка загрузки",
                {
                    type:"error"
                }
            );


        }


    }









    executeCode(code){


        try{


            eval(code);



            BdApi.UI.showToast(
                "Код выполняется",
                {
                    type:"success"
                }
            );



        }


        catch(error){


            console.error(error);



            BdApi.UI.showToast(
                "Ошибка выполнения",
                {
                    type:"error"
                }
            );


        }


    }









    stop() {
        this.started = false;

        if (this.interval)
            clearInterval(this.interval);

        if (this.questTimer)
            clearInterval(this.questTimer);

        if (this.platformInterval)
            clearInterval(this.platformInterval);

        const button = document.getElementById("satanet-start-button");
        if (button) button.remove();

        const wrapper = document.getElementById("satanet-quests-badge-wrapper");
        if (wrapper) wrapper.remove();

        const topbarWrapper = document.getElementById("satanet-topbar-wrapper");
        if (topbarWrapper) topbarWrapper.remove();

        const backdrop = document.getElementById("satanet-claim-modal-backdrop");
        if (backdrop) backdrop.remove();

        BdApi.DOM.removeStyle("SatanetFarmStyles");
    }

};


