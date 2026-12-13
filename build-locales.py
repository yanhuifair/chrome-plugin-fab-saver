#!/usr/bin/env python3
# 生成 _locales/<locale>/messages.json（en 为基线，其余按需覆盖）
import json, os, collections

EN = {
    "extName": "Fab Saver",
    "extDesc": "Bulk-add every free Quixel Megascans listing (or all free Fab assets) to your Fab library.",
    "panelTitle": "Fab Saver",

    "added": "Added",
    "owned": "Saved",
    "failed": "Failed",

    "start": "Start import",
    "resume": "Resume import",
    "pause": "Pause",
    "reset": "Reset progress",
    "resetConfirm": "Clear scan progress and start over?",

    "scopeLabel": "Scope",
    "rateLabel": "Rate",
    "rateUnit": "/ min",
    "scopeMegascans": "Quixel Megascans · {0}",
    "scopeAllFree": "All free Fab · {0}",

    "stateIdle": "Not started",
    "stateIdleScanned": "Not started · {0} scanned",
    "stateRunning": "Running · {0}/min",
    "statePreparing": "Running · preparing",
    "statePaused": "Paused · resumable",
    "stateDone": "All done",
    "stateError": "Stopped · needs attention",

    "etaMin": "~{0} min left",
    "etaHM": "~{0} h {1} min left",

    "hintLogin": "Open and sign in to fab.com first.",
    "hintNoScript": "Script not found on this page — reload fab.com and retry.",
    "collapse": "Collapse",
    "expand": "Expand",

    "stReading": "Checking sign-in…",
    "stRateLimited": "Rate limited ({0}). Pausing {1}s, then {2}/min.",
    "stSellerFallback": "Seller id filter returned nothing — retrying by seller name…",
    "stMax": "Reached this run's cap ({0}) — stopped.",
    "stSearchFail": "Search failed: {0}",
    "stStopped": "Stopped — start again to resume from the cursor.",
    "stDone": "All done",
    "stError": "Error: {0}",
    "stUnauthorized": "Session invalid (401). Reload fab.com, sign in, and add one item manually first.",
    "stAutoResume": "Unfinished run found — resuming in 2s…",
    "stReset": "Progress cleared",
    "stStopping": "Stopping…",
}

LOC = collections.OrderedDict()

LOC["zh_CN"] = {
    "extName": "Fab Saver",
    "extDesc": "把 Quixel Megascans（或全站）免费资源批量加入你的 Fab 库：边扫边入库、限速自适应、断点续传。",
    "panelTitle": "Fab Saver",
    "added": "已入库", "owned": "已保存", "failed": "失败",
    "start": "开始入库", "resume": "继续入库", "pause": "暂停",
    "reset": "重置进度", "resetConfirm": "清空扫描进度并从头开始？",
    "scopeLabel": "范围", "rateLabel": "速率", "rateUnit": "条 / 分钟",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "全站免费 · {0}",
    "stateIdle": "未开始", "stateIdleScanned": "未开始 · 已扫描 {0}",
    "stateRunning": "运行中 · {0} 条/分", "statePreparing": "运行中 · 准备中",
    "statePaused": "已暂停 · 可继续", "stateDone": "全部完成",
    "stateError": "已停止 · 需处理",
    "etaMin": "余 {0} 分钟", "etaHM": "余 {0} 小时 {1} 分",
    "hintLogin": "请先打开并登录 fab.com 页面，再从这里点开始。",
    "hintNoScript": "页面里没找到脚本，请刷新 fab.com 页面后重试。",
    "collapse": "折叠", "expand": "展开",
    "stReading": "读取登录状态…",
    "stRateLimited": "被限速（{0}），暂停 {1} 秒，之后 {2} 条/分",
    "stSellerFallback": "卖家 ID 过滤无结果，改用卖家名重试…",
    "stMax": "已达本次上限 {0} 条，已停止",
    "stSearchFail": "搜索失败：{0}",
    "stStopped": "已停止（再点开始可从断点继续）",
    "stDone": "全部完成",
    "stError": "出错：{0}",
    "stUnauthorized": "登录态无效（401）。请刷新 fab.com、确认已登录，并先在网页上手动入库一个资源。",
    "stAutoResume": "检测到未完成的进度，2 秒后自动继续…",
    "stReset": "进度已重置", "stStopping": "停止中…",
}

LOC["zh_TW"] = {
    "extName": "Fab Saver",
    "extDesc": "把 Quixel Megascans（或全站）免費資源批次加入你的 Fab 庫：邊掃邊入庫、限速自動調整、可續傳。",
    "panelTitle": "Fab Saver",
    "added": "已入庫", "owned": "已儲存", "failed": "失敗",
    "start": "開始入庫", "resume": "繼續入庫", "pause": "暫停",
    "reset": "重設進度", "resetConfirm": "清除掃描進度並從頭開始？",
    "scopeLabel": "範圍", "rateLabel": "速率", "rateUnit": "筆 / 分鐘",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "全站免費 · {0}",
    "stateIdle": "未開始", "stateIdleScanned": "未開始 · 已掃描 {0}",
    "stateRunning": "執行中 · {0} 筆/分", "statePreparing": "執行中 · 準備中",
    "statePaused": "已暫停 · 可繼續", "stateDone": "全部完成",
    "stateError": "已停止 · 需處理",
    "etaMin": "剩 {0} 分鐘", "etaHM": "剩 {0} 小時 {1} 分",
    "hintLogin": "請先開啟並登入 fab.com 頁面，再從這裡開始。",
    "hintNoScript": "頁面找不到腳本，請重新整理 fab.com 後再試。",
    "collapse": "收合", "expand": "展開",
    "stReading": "讀取登入狀態…",
    "stRateLimited": "被限速（{0}），暫停 {1} 秒，之後 {2} 筆/分",
    "stSellerFallback": "賣家 ID 過濾無結果，改用賣家名稱重試…",
    "stMax": "已達本次上限 {0} 筆，已停止",
    "stSearchFail": "搜尋失敗：{0}",
    "stStopped": "已停止（再按開始可從斷點繼續）",
    "stDone": "全部完成",
    "stError": "發生錯誤：{0}",
    "stUnauthorized": "登入狀態失效（401）。請重新整理 fab.com、確認已登入，並先在網頁上手動入庫一項資源。",
    "stAutoResume": "偵測到未完成的進度，2 秒後自動繼續…",
    "stReset": "進度已重設", "stStopping": "停止中…",
}

LOC["ja"] = {
    "extName": "Fab Saver",
    "extDesc": "Quixel Megascans（または Fab 全体）の無料アセットをまとめて Fab ライブラリに追加します。",
    "panelTitle": "Fab Saver",
    "added": "追加済み", "owned": "保存済み", "failed": "失敗",
    "start": "開始", "resume": "再開", "pause": "一時停止",
    "reset": "進捗をリセット", "resetConfirm": "スキャン進捗を消して最初からやり直しますか？",
    "scopeLabel": "範囲", "rateLabel": "速度", "rateUnit": "件 / 分",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab 全無料 · {0}",
    "stateIdle": "未開始", "stateIdleScanned": "未開始 · {0} 件スキャン",
    "stateRunning": "実行中 · {0} 件/分", "statePreparing": "実行中 · 準備中",
    "statePaused": "一時停止 · 再開可", "stateDone": "すべて完了",
    "stateError": "停止 · 要確認",
    "etaMin": "残り約 {0} 分", "etaHM": "残り約 {0} 時間 {1} 分",
    "hintLogin": "先に fab.com を開いてログインしてから開始してください。",
    "hintNoScript": "ページにスクリプトが見つかりません。fab.com を再読み込みしてください。",
    "collapse": "折りたたむ", "expand": "展開する",
    "stReading": "ログイン状態を確認中…",
    "stRateLimited": "レート制限（{0}）。{1} 秒待機し、{2}/分に減速します。",
    "stSellerFallback": "販売者 ID の絞り込みが空でした。販売者名で再試行します…",
    "stMax": "今回の上限 {0} 件に達したため停止しました。",
    "stSearchFail": "検索に失敗：{0}",
    "stStopped": "停止しました（再開で続きから実行します）。",
    "stDone": "すべて完了",
    "stError": "エラー：{0}",
    "stUnauthorized": "セッション無効（401）。fab.com を再読み込みしてログインし、先に 1 件を手動でライブラリに追加してください。",
    "stAutoResume": "未完了の進捗を検出しました。2 秒後に再開します…",
    "stReset": "進捗をクリアしました", "stStopping": "停止中…",
}

LOC["ko"] = {
    "extName": "Fab Saver",
    "extDesc": "Quixel Megascans(또는 Fab 전체) 무료 애셋을 한 번에 Fab 라이브러리에 추가합니다.",
    "panelTitle": "Fab Saver",
    "added": "추가됨", "owned": "저장됨", "failed": "실패",
    "start": "시작", "resume": "계속", "pause": "일시정지",
    "reset": "진행 초기화", "resetConfirm": "스캔 진행을 지우고 처음부터 시작할까요?",
    "scopeLabel": "범위", "rateLabel": "속도", "rateUnit": "개 / 분",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab 전체 무료 · {0}",
    "stateIdle": "시작 안 함", "stateIdleScanned": "시작 안 함 · {0}개 스캔",
    "stateRunning": "실행 중 · {0}개/분", "statePreparing": "실행 중 · 준비 중",
    "statePaused": "일시정지 · 이어서 가능", "stateDone": "모두 완료",
    "stateError": "중지됨 · 확인 필요",
    "etaMin": "약 {0}분 남음", "etaHM": "약 {0}시간 {1}분 남음",
    "hintLogin": "먼저 fab.com을 열고 로그인한 뒤 시작하세요.",
    "hintNoScript": "페이지에서 스크립트를 찾지 못했습니다. fab.com을 새로고침하세요.",
    "collapse": "접기", "expand": "펼치기",
    "stReading": "로그인 상태 확인 중…",
    "stRateLimited": "속도 제한({0}). {1}초 대기 후 {2}/분으로 낮춥니다.",
    "stSellerFallback": "판매자 ID 필터 결과가 없습니다. 판매자 이름으로 재시도…",
    "stMax": "이번 실행 한도 {0}개에 도달해 중지했습니다.",
    "stSearchFail": "검색 실패: {0}",
    "stStopped": "중지됨 — 다시 시작하면 이어서 진행합니다.",
    "stDone": "모두 완료",
    "stError": "오류: {0}",
    "stUnauthorized": "세션이 유효하지 않습니다(401). fab.com을 새로고침하고 로그인한 뒤, 먼저 한 개를 수동으로 라이브러리에 추가하세요.",
    "stAutoResume": "미완료 진행을 감지했습니다. 2초 후 자동 재개…",
    "stReset": "진행 기록을 지웠습니다", "stStopping": "중지 중…",
}

LOC["fr"] = {
    "extName": "Fab Saver",
    "extDesc": "Ajoute en masse tous les assets gratuits Quixel Megascans (ou tout Fab) à votre bibliothèque Fab.",
    "panelTitle": "Fab Saver",
    "added": "Ajoutés", "owned": "Enregistrés", "failed": "Échecs",
    "start": "Démarrer", "resume": "Reprendre", "pause": "Pause",
    "reset": "Réinitialiser", "resetConfirm": "Effacer la progression du scan et recommencer ?",
    "scopeLabel": "Portée", "rateLabel": "Débit", "rateUnit": "/ min",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab gratuit · {0}",
    "stateIdle": "Non démarré", "stateIdleScanned": "Non démarré · {0} scannés",
    "stateRunning": "En cours · {0}/min", "statePreparing": "En cours · préparation",
    "statePaused": "En pause · reprenable", "stateDone": "Terminé",
    "stateError": "Arrêté · à vérifier",
    "etaMin": "~{0} min restantes", "etaHM": "~{0} h {1} min restantes",
    "hintLogin": "Ouvrez et connectez-vous à fab.com d'abord.",
    "hintNoScript": "Script introuvable sur la page — rechargez fab.com.",
    "collapse": "Réduire", "expand": "Développer",
    "stReading": "Vérification de la connexion…",
    "stRateLimited": "Débit limité ({0}). Pause de {1} s, puis {2}/min.",
    "stSellerFallback": "Aucun résultat avec l'id vendeur — nouvelle tentative par nom…",
    "stMax": "Limite de {0} pour cette exécution atteinte — arrêt.",
    "stSearchFail": "Échec de la recherche : {0}",
    "stStopped": "Arrêté — relancez pour reprendre au curseur.",
    "stDone": "Terminé",
    "stError": "Erreur : {0}",
    "stUnauthorized": "Session invalide (401). Rechargez fab.com, connectez-vous et ajoutez d'abord un élément manuellement.",
    "stAutoResume": "Progression inachevée détectée — reprise dans 2 s…",
    "stReset": "Progression effacée", "stStopping": "Arrêt…",
}

LOC["de"] = {
    "extName": "Fab Saver",
    "extDesc": "Fügt alle kostenlosen Quixel-Megascans-Listings (oder alle Gratis-Assets von Fab) gesammelt zur Fab-Bibliothek hinzu.",
    "panelTitle": "Fab Saver",
    "added": "Hinzugefügt", "owned": "Gespeichert", "failed": "Fehler",
    "start": "Starten", "resume": "Fortsetzen", "pause": "Pause",
    "reset": "Fortschritt löschen", "resetConfirm": "Scanfortschritt löschen und neu beginnen?",
    "scopeLabel": "Umfang", "rateLabel": "Rate", "rateUnit": "/ Min.",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab gratis · {0}",
    "stateIdle": "Nicht gestartet", "stateIdleScanned": "Nicht gestartet · {0} gescannt",
    "stateRunning": "Läuft · {0}/Min.", "statePreparing": "Läuft · wird vorbereitet",
    "statePaused": "Pausiert · fortsetzbar", "stateDone": "Fertig",
    "stateError": "Gestoppt · prüfen",
    "etaMin": "ca. {0} Min. übrig", "etaHM": "ca. {0} Std. {1} Min. übrig",
    "hintLogin": "Zuerst fab.com öffnen und anmelden.",
    "hintNoScript": "Skript nicht auf der Seite gefunden — fab.com neu laden.",
    "collapse": "Einklappen", "expand": "Ausklappen",
    "stReading": "Anmeldung wird geprüft…",
    "stRateLimited": "Ratenlimit ({0}). Pause {1}s, dann {2}/Min.",
    "stSellerFallback": "Verkäufer-ID-Filter leer — neuer Versuch über Verkäufernamen…",
    "stMax": "Limit von {0} für diesen Lauf erreicht — gestoppt.",
    "stSearchFail": "Suche fehlgeschlagen: {0}",
    "stStopped": "Gestoppt — erneut starten, um am Cursor weiterzumachen.",
    "stDone": "Fertig",
    "stError": "Fehler: {0}",
    "stUnauthorized": "Sitzung ungültig (401). fab.com neu laden, anmelden und zuerst ein Asset manuell hinzufügen.",
    "stAutoResume": "Unvollständiger Lauf gefunden — Fortsetzung in 2 s…",
    "stReset": "Fortschritt gelöscht", "stStopping": "Wird gestoppt…",
}

LOC["es"] = {
    "extName": "Fab Saver",
    "extDesc": "Añade en bloque todos los recursos gratuitos de Quixel Megascans (o de todo Fab) a tu biblioteca de Fab.",
    "panelTitle": "Fab Saver",
    "added": "Añadidos", "owned": "Guardados", "failed": "Fallos",
    "start": "Iniciar", "resume": "Continuar", "pause": "Pausar",
    "reset": "Reiniciar progreso", "resetConfirm": "¿Borrar el progreso del escaneo y empezar de cero?",
    "scopeLabel": "Alcance", "rateLabel": "Ritmo", "rateUnit": "/ min",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab gratis · {0}",
    "stateIdle": "Sin iniciar", "stateIdleScanned": "Sin iniciar · {0} escaneados",
    "stateRunning": "En curso · {0}/min", "statePreparing": "En curso · preparando",
    "statePaused": "En pausa · se puede continuar", "stateDone": "Todo listo",
    "stateError": "Detenido · requiere atención",
    "etaMin": "~{0} min restantes", "etaHM": "~{0} h {1} min restantes",
    "hintLogin": "Abre e inicia sesión en fab.com primero.",
    "hintNoScript": "No se encontró el script en la página — recarga fab.com.",
    "collapse": "Contraer", "expand": "Expandir",
    "stReading": "Comprobando sesión…",
    "stRateLimited": "Límite de peticiones ({0}). Pausa de {1} s, luego {2}/min.",
    "stSellerFallback": "El filtro por id de vendedor no devolvió nada — reintentando por nombre…",
    "stMax": "Se alcanzó el límite de {0} de esta ejecución — detenido.",
    "stSearchFail": "Error de búsqueda: {0}",
    "stStopped": "Detenido — inicia de nuevo para continuar desde el cursor.",
    "stDone": "Todo listo",
    "stError": "Error: {0}",
    "stUnauthorized": "Sesión no válida (401). Recarga fab.com, inicia sesión y añade antes un elemento manualmente.",
    "stAutoResume": "Se encontró una ejecución sin terminar — reanudando en 2 s…",
    "stReset": "Progreso borrado", "stStopping": "Deteniendo…",
}

LOC["pt_BR"] = {
    "extName": "Fab Saver",
    "extDesc": "Adiciona em massa todos os assets gratuitos do Quixel Megascans (ou de todo o Fab) à sua biblioteca do Fab.",
    "panelTitle": "Fab Saver",
    "added": "Adicionados", "owned": "Salvos", "failed": "Falhas",
    "start": "Iniciar", "resume": "Continuar", "pause": "Pausar",
    "reset": "Zerar progresso", "resetConfirm": "Limpar o progresso da varredura e começar de novo?",
    "scopeLabel": "Escopo", "rateLabel": "Ritmo", "rateUnit": "/ min",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab grátis · {0}",
    "stateIdle": "Não iniciado", "stateIdleScanned": "Não iniciado · {0} verificados",
    "stateRunning": "Em execução · {0}/min", "statePreparing": "Em execução · preparando",
    "statePaused": "Pausado · pode continuar", "stateDone": "Tudo concluído",
    "stateError": "Parado · precisa de atenção",
    "etaMin": "~{0} min restantes", "etaHM": "~{0} h {1} min restantes",
    "hintLogin": "Abra e entre no fab.com primeiro.",
    "hintNoScript": "Script não encontrado na página — recarregue o fab.com.",
    "collapse": "Recolher", "expand": "Expandir",
    "stReading": "Verificando login…",
    "stRateLimited": "Limite de requisições ({0}). Pausa de {1}s, depois {2}/min.",
    "stSellerFallback": "O filtro por id do vendedor não retornou nada — tentando pelo nome…",
    "stMax": "Limite de {0} desta execução atingido — parado.",
    "stSearchFail": "Falha na busca: {0}",
    "stStopped": "Parado — inicie de novo para continuar do cursor.",
    "stDone": "Tudo concluído",
    "stError": "Erro: {0}",
    "stUnauthorized": "Sessão inválida (401). Recarregue o fab.com, entre na conta e adicione um item manualmente primeiro.",
    "stAutoResume": "Execução incompleta encontrada — retomando em 2s…",
    "stReset": "Progresso limpo", "stStopping": "Parando…",
}

LOC["ru"] = {
    "extName": "Fab Saver",
    "extDesc": "Массово добавляет все бесплатные ресурсы Quixel Megascans (или всего Fab) в вашу библиотеку Fab.",
    "panelTitle": "Fab Saver",
    "added": "Добавлено", "owned": "Сохранено", "failed": "Ошибки",
    "start": "Начать", "resume": "Продолжить", "pause": "Пауза",
    "reset": "Сбросить прогресс", "resetConfirm": "Очистить прогресс сканирования и начать заново?",
    "scopeLabel": "Охват", "rateLabel": "Скорость", "rateUnit": "/ мин",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Весь бесплатный Fab · {0}",
    "stateIdle": "Не запущено", "stateIdleScanned": "Не запущено · просканировано {0}",
    "stateRunning": "Работает · {0}/мин", "statePreparing": "Работает · подготовка",
    "statePaused": "Пауза · можно продолжить", "stateDone": "Готово",
    "stateError": "Остановлено · требует внимания",
    "etaMin": "осталось ~{0} мин", "etaHM": "осталось ~{0} ч {1} мин",
    "hintLogin": "Сначала откройте fab.com и войдите в аккаунт.",
    "hintNoScript": "Скрипт не найден на странице — перезагрузите fab.com.",
    "collapse": "Свернуть", "expand": "Развернуть",
    "stReading": "Проверка входа…",
    "stRateLimited": "Ограничение запросов ({0}). Пауза {1} с, затем {2}/мин.",
    "stSellerFallback": "Фильтр по id продавца пуст — повтор по имени продавца…",
    "stMax": "Достигнут лимит этой сессии ({0}) — остановлено.",
    "stSearchFail": "Ошибка поиска: {0}",
    "stStopped": "Остановлено — запустите снова, чтобы продолжить с курсора.",
    "stDone": "Готово",
    "stError": "Ошибка: {0}",
    "stUnauthorized": "Сессия недействительна (401). Перезагрузите fab.com, войдите и сначала добавьте один ресурс вручную.",
    "stAutoResume": "Найден незавершённый запуск — продолжим через 2 с…",
    "stReset": "Прогресс очищен", "stStopping": "Остановка…",
}

LOC["it"] = {
    "extName": "Fab Saver",
    "extDesc": "Aggiunge in blocco tutte le risorse gratuite di Quixel Megascans (o di tutto Fab) alla tua libreria Fab.",
    "panelTitle": "Fab Saver",
    "added": "Aggiunti", "owned": "Salvati", "failed": "Errori",
    "start": "Avvia", "resume": "Riprendi", "pause": "Pausa",
    "reset": "Azzera progresso", "resetConfirm": "Cancellare il progresso della scansione e ricominciare?",
    "scopeLabel": "Ambito", "rateLabel": "Velocità", "rateUnit": "/ min",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Fab gratuito · {0}",
    "stateIdle": "Non avviato", "stateIdleScanned": "Non avviato · {0} analizzati",
    "stateRunning": "In corso · {0}/min", "statePreparing": "In corso · preparazione",
    "statePaused": "In pausa · riprendibile", "stateDone": "Tutto completato",
    "stateError": "Fermato · da verificare",
    "etaMin": "~{0} min rimasti", "etaHM": "~{0} h {1} min rimasti",
    "hintLogin": "Apri e accedi a fab.com prima.",
    "hintNoScript": "Script non trovato nella pagina — ricarica fab.com.",
    "collapse": "Comprimi", "expand": "Espandi",
    "stReading": "Verifica accesso…",
    "stRateLimited": "Limite di richieste ({0}). Pausa di {1} s, poi {2}/min.",
    "stSellerFallback": "Il filtro per id venditore non ha risultati — nuovo tentativo per nome…",
    "stMax": "Raggiunto il limite di {0} di questa esecuzione — fermato.",
    "stSearchFail": "Ricerca non riuscita: {0}",
    "stStopped": "Fermato — riavvia per continuare dal cursore.",
    "stDone": "Tutto completato",
    "stError": "Errore: {0}",
    "stUnauthorized": "Sessione non valida (401). Ricarica fab.com, accedi e aggiungi prima un elemento manualmente.",
    "stAutoResume": "Trovata un'esecuzione incompleta — ripresa tra 2 s…",
    "stReset": "Progresso cancellato", "stStopping": "Arresto…",
}

LOC["pl"] = {
    "extName": "Fab Saver",
    "extDesc": "Zbiorczo dodaje wszystkie darmowe zasoby Quixel Megascans (lub całego Fab) do Twojej biblioteki Fab.",
    "panelTitle": "Fab Saver",
    "added": "Dodane", "owned": "Zapisane", "failed": "Błędy",
    "start": "Start", "resume": "Wznów", "pause": "Pauza",
    "reset": "Wyczyść postęp", "resetConfirm": "Wyczyścić postęp skanowania i zacząć od nowa?",
    "scopeLabel": "Zakres", "rateLabel": "Tempo", "rateUnit": "/ min",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Cały darmowy Fab · {0}",
    "stateIdle": "Nie uruchomiono", "stateIdleScanned": "Nie uruchomiono · przeskanowano {0}",
    "stateRunning": "Działa · {0}/min", "statePreparing": "Działa · przygotowanie",
    "statePaused": "Wstrzymane · można wznowić", "stateDone": "Gotowe",
    "stateError": "Zatrzymane · wymaga uwagi",
    "etaMin": "pozostało ~{0} min", "etaHM": "pozostało ~{0} godz. {1} min",
    "hintLogin": "Najpierw otwórz fab.com i się zaloguj.",
    "hintNoScript": "Nie znaleziono skryptu na stronie — odśwież fab.com.",
    "collapse": "Zwiń", "expand": "Rozwiń",
    "stReading": "Sprawdzanie logowania…",
    "stRateLimited": "Limit zapytań ({0}). Pauza {1} s, potem {2}/min.",
    "stSellerFallback": "Filtr po id sprzedawcy nic nie zwrócił — ponawiam po nazwie…",
    "stMax": "Osiągnięto limit {0} w tym uruchomieniu — zatrzymano.",
    "stSearchFail": "Wyszukiwanie nie powiodło się: {0}",
    "stStopped": "Zatrzymano — uruchom ponownie, aby kontynuować od kursora.",
    "stDone": "Gotowe",
    "stError": "Błąd: {0}",
    "stUnauthorized": "Sesja nieprawidłowa (401). Odśwież fab.com, zaloguj się i najpierw dodaj jeden zasób ręcznie.",
    "stAutoResume": "Znaleziono niedokończone uruchomienie — wznowienie za 2 s…",
    "stReset": "Wyczyszczono postęp", "stStopping": "Zatrzymywanie…",
}

LOC["tr"] = {
    "extName": "Fab Saver",
    "extDesc": "Tüm ücretsiz Quixel Megascans (veya Fab geneli) varlıklarını topluca Fab kitaplığınıza ekler.",
    "panelTitle": "Fab Saver",
    "added": "Eklendi", "owned": "Kaydedilen", "failed": "Hatalar",
    "start": "Başlat", "resume": "Devam", "pause": "Duraklat",
    "reset": "İlerlemeyi sıfırla", "resetConfirm": "Tarama ilerlemesi silinip baştan başlansın mı?",
    "scopeLabel": "Kapsam", "rateLabel": "Hız", "rateUnit": "/ dk",
    "scopeMegascans": "Quixel Megascans · {0}", "scopeAllFree": "Tüm ücretsiz Fab · {0}",
    "stateIdle": "Başlatılmadı", "stateIdleScanned": "Başlatılmadı · {0} tarandı",
    "stateRunning": "Çalışıyor · {0}/dk", "statePreparing": "Çalışıyor · hazırlanıyor",
    "statePaused": "Duraklatıldı · devam edilebilir", "stateDone": "Tamamlandı",
    "stateError": "Durduruldu · kontrol gerekli",
    "etaMin": "~{0} dk kaldı", "etaHM": "~{0} sa {1} dk kaldı",
    "hintLogin": "Önce fab.com'u açıp giriş yapın.",
    "hintNoScript": "Sayfada betik bulunamadı — fab.com'u yenileyin.",
    "collapse": "Daralt", "expand": "Genişlet",
    "stReading": "Oturum kontrol ediliyor…",
    "stRateLimited": "Hız sınırı ({0}). {1} sn bekleyip {2}/dk hızına inilecek.",
    "stSellerFallback": "Satıcı kimliği filtresi boş — satıcı adıyla yeniden denenecek…",
    "stMax": "Bu çalıştırma için {0} sınırına ulaşıldı — durduruldu.",
    "stSearchFail": "Arama başarısız: {0}",
    "stStopped": "Durduruldu — imleçten devam etmek için yeniden başlatın.",
    "stDone": "Tamamlandı",
    "stError": "Hata: {0}",
    "stUnauthorized": "Oturum geçersiz (401). fab.com'u yenileyin, giriş yapın ve önce bir öğeyi elle ekleyin.",
    "stAutoResume": "Tamamlanmamış çalıştırma bulundu — 2 sn içinde devam edilecek…",
    "stReset": "İlerleme temizlendi", "stStopping": "Durduruluyor…",
}

EN["skippedPaid"] = "skipped non-free: {0}"
LOC["zh_CN"]["skippedPaid"] = "已跳过非免费 {0} 个"
LOC["zh_TW"]["skippedPaid"] = "已略過非免費 {0} 個"
LOC["ja"]["skippedPaid"] = "有料 {0} 件をスキップ"
LOC["ko"]["skippedPaid"] = "무료 아님 {0}개 건너뜀"
LOC["fr"]["skippedPaid"] = "non gratuits ignorés : {0}"
LOC["de"]["skippedPaid"] = "nicht kostenlos übersprungen: {0}"
LOC["es"]["skippedPaid"] = "no gratuitos omitidos: {0}"
LOC["pt_BR"]["skippedPaid"] = "não gratuitos ignorados: {0}"
LOC["ru"]["skippedPaid"] = "пропущено платных: {0}"
LOC["it"]["skippedPaid"] = "non gratuiti saltati: {0}"
LOC["pl"]["skippedPaid"] = "pominięto płatne: {0}"
LOC["tr"]["skippedPaid"] = "ücretsiz olmayan atlandı: {0}"

# 失败重试状态提示（{0}=当前第几次, {1}=最大重试次数）
EN["stRetry"] = "Failed — retrying ({0}/{1})…"
EN["stRetryFailed"] = "Still failed after {0} retries — skipped."
LOC["zh_CN"]["stRetry"] = "失败，正在重试（{0}/{1}）…"
LOC["zh_CN"]["stRetryFailed"] = "重试 {0} 次后仍失败，已跳过"
LOC["zh_TW"]["stRetry"] = "失敗，正在重試（{0}/{1}）…"
LOC["zh_TW"]["stRetryFailed"] = "重試 {0} 次後仍失敗，已略過"
LOC["ja"]["stRetry"] = "失敗 — 再試行中（{0}/{1}）…"
LOC["ja"]["stRetryFailed"] = "{0} 回再試行しても失敗、スキップ"
LOC["ko"]["stRetry"] = "실패 — 재시도 중({0}/{1})…"
LOC["ko"]["stRetryFailed"] = "{0}회 재시도 후 실패, 건너뜀"
LOC["fr"]["stRetry"] = "Échec — nouvel essai ({0}/{1})…"
LOC["fr"]["stRetryFailed"] = "Échec après {0} tentatives — ignoré."
LOC["de"]["stRetry"] = "Fehlgeschlagen — erneuter Versuch ({0}/{1})…"
LOC["de"]["stRetryFailed"] = "Nach {0} Versuchen weiterhin fehlgeschlagen — übersprungen."
LOC["es"]["stRetry"] = "Error — reintentando ({0}/{1})…"
LOC["es"]["stRetryFailed"] = "Sigue fallando tras {0} reintentos — omitido."
LOC["pt_BR"]["stRetry"] = "Falha — tentando novamente ({0}/{1})…"
LOC["pt_BR"]["stRetryFailed"] = "Ainda falhou após {0} tentativas — ignorado."
LOC["ru"]["stRetry"] = "Ошибка — повтор ({0}/{1})…"
LOC["ru"]["stRetryFailed"] = "Всё ещё ошибка после {0} попыток — пропущено."
LOC["it"]["stRetry"] = "Errore — nuovo tentativo ({0}/{1})…"
LOC["it"]["stRetryFailed"] = "Ancora fallito dopo {0} tentativi — saltato."
LOC["pl"]["stRetry"] = "Błąd — ponowna próba ({0}/{1})…"
LOC["pl"]["stRetryFailed"] = "Nadal błąd po {0} próbach — pominięto."
LOC["tr"]["stRetry"] = "Başarısız — yeniden deneniyor ({0}/{1})…"
LOC["tr"]["stRetryFailed"] = "{0} deneme sonra hâlâ başarısız — atlandı."

# 限时免费统计注记（{0}=数量）
EN["limitedFree"] = "incl. {0} limited-time free"
LOC["zh_CN"]["limitedFree"] = "含限时免费 {0} 个"
LOC["zh_TW"]["limitedFree"] = "含限時免費 {0} 個"
LOC["ja"]["limitedFree"] = "期間限定無料 {0} 件 포함"
LOC["ko"]["limitedFree"] = "기간 한정 무료 {0}개 포함"
LOC["fr"]["limitedFree"] = "dont {0} gratuits temporaires"
LOC["de"]["limitedFree"] = "inkl. {0} zeitlich begrenzt kostenlos"
LOC["es"]["limitedFree"] = "incl. {0} gratis por tiempo limitado"
LOC["pt_BR"]["limitedFree"] = "incl. {0} grátis por tempo limitado"
LOC["ru"]["limitedFree"] = "вкл. {0} бесплатно по акции"
LOC["it"]["limitedFree"] = "incl. {0} gratuiti a tempo limitato"
LOC["pl"]["limitedFree"] = "w tym {0} darmowych czasowo"
LOC["tr"]["limitedFree"] = "ücretsiz {0} geçici ürün dahil"

# 面板显示开关
EN["showPanel"] = "Show panel on fab.com"
EN["showPanelHint"] = "Uncheck to hide the floating panel on the page (the toolbar popup still works)."
EN["hidePanel"] = "Hide panel"
LOC["zh_CN"]["showPanel"] = "在网页中显示面板"
LOC["zh_CN"]["showPanelHint"] = "取消勾选可隐藏 fab.com 页面上的浮窗面板（工具栏弹窗仍可用）"
LOC["zh_CN"]["hidePanel"] = "隐藏面板"
LOC["zh_TW"]["showPanel"] = "在網頁中顯示面板"
LOC["zh_TW"]["showPanelHint"] = "取消勾選可隱藏 fab.com 頁面上的浮動面板（工具列彈出視窗仍可用）"
LOC["zh_TW"]["hidePanel"] = "隱藏面板"
LOC["ja"]["showPanel"] = "fab.com にパネルを表示"
LOC["ja"]["showPanelHint"] = "オフにするとページのフローティングパネルを非表示にします（ツールバーのポップアップは利用可）。"
LOC["ja"]["hidePanel"] = "パネルを隠す"
LOC["ko"]["showPanel"] = "fab.com에 패널 표시"
LOC["ko"]["showPanelHint"] = "선택 해제하면 페이지의 플로팅 패널을 숨깁니다(도구 모음 팝업은 계속 사용 가능)."
LOC["ko"]["hidePanel"] = "패널 숨기기"
LOC["fr"]["showPanel"] = "Afficher le panneau sur fab.com"
LOC["fr"]["showPanelHint"] = "Décochez pour masquer le panneau flottant (le popup de la barre d'outils reste utilisable)."
LOC["fr"]["hidePanel"] = "Masquer le panneau"
LOC["de"]["showPanel"] = "Panel auf fab.com anzeigen"
LOC["de"]["showPanelHint"] = "Abwählen, um das schwebende Panel auszublenden (Symbolleisten-Popup bleibt nutzbar)."
LOC["de"]["hidePanel"] = "Panel ausblenden"
LOC["es"]["showPanel"] = "Mostrar panel en fab.com"
LOC["es"]["showPanelHint"] = "Desmarca para ocultar el panel flotante (la ventana de la barra de herramientas sigue funcionando)."
LOC["es"]["hidePanel"] = "Ocultar panel"
LOC["pt_BR"]["showPanel"] = "Mostrar painel no fab.com"
LOC["pt_BR"]["showPanelHint"] = "Desmarque para ocultar o painel flutuante (o popup da barra de ferramentas continua funcionando)."
LOC["pt_BR"]["hidePanel"] = "Ocultar painel"
LOC["ru"]["showPanel"] = "Показывать панель на fab.com"
LOC["ru"]["showPanelHint"] = "Снимите флажок, чтобы скрыть плавающую панель (всплывающее окно на панели инструментов остаётся доступным)."
LOC["ru"]["hidePanel"] = "Скрыть панель"
LOC["it"]["showPanel"] = "Mostra pannello su fab.com"
LOC["it"]["showPanelHint"] = "Deseleziona per nascondere il pannello flottante (il popup della barra degli strumenti resta utilizzabile)."
LOC["it"]["hidePanel"] = "Nascondi pannello"
LOC["pl"]["showPanel"] = "Pokaż panel na fab.com"
LOC["pl"]["showPanelHint"] = "Odznacz, aby ukryć pływający panel (popup na pasku narzędzi pozostaje dostępny)."
LOC["pl"]["hidePanel"] = "Ukryj panel"
LOC["tr"]["showPanel"] = "fab.com'da paneli göster"
LOC["tr"]["showPanelHint"] = "Yüzen paneli gizlemek için işareti kaldırın (araç çubuğu açılır penceresi çalışmaya devam eder)."
LOC["tr"]["hidePanel"] = "Paneli gizle"

# 后台保活开关
EN["keepAlive"] = "Keep tab active in background"
EN["keepAliveHint"] = "Plays silent audio so Chrome won't slow the import when you switch tabs. Requires the Fab tab to stay open."
LOC["zh_CN"]["keepAlive"] = "后台保活（切标签页不降速）"
LOC["zh_CN"]["keepAliveHint"] = "播放静音音频，切到别的标签页时入库也不降速。需保持 Fab 标签页打开。关掉 Chrome 后仍会停止。"
LOC["zh_TW"]["keepAlive"] = "背景保活（切分頁不降速）"
LOC["zh_TW"]["keepAliveHint"] = "播放靜音音訊，切到其他分頁時入庫也不降速。需保持 Fab 分頁開啟。"
LOC["ja"]["keepAlive"] = "バックグラウンド維持"
LOC["ja"]["keepAliveHint"] = "静かな音声を再生し、タブを切り替えても処理を高速に保ちます。Fab タブを開いたままにしてください。"
LOC["ko"]["keepAlive"] = "백그라운드 유지"
LOC["ko"]["keepAliveHint"] = "무음 오디오를 재생해 탭을 전환해도 속도가 떨어지지 않습니다. Fab 탭을 열어 두세요."
LOC["fr"]["keepAlive"] = "Maintenir l'onglet actif"
LOC["fr"]["keepAliveHint"] = "Joue un audio silencieux pour éviter le ralentissement en arrière-plan. Gardez l'onglet Fab ouvert."
LOC["de"]["keepAlive"] = "Tab im Hintergrund aktiv halten"
LOC["de"]["keepAliveHint"] = "Spielt stummes Audio ab, damit der Import beim Tab-Wechsel nicht verlangsamt wird. Fab-Tab offen lassen."
LOC["es"]["keepAlive"] = "Mantener pestaña activa"
LOC["es"]["keepAliveHint"] = "Reproduce audio silencioso para evitar la ralentización al cambiar de pestaña. Mantén la pestaña de Fab abierta."
LOC["pt_BR"]["keepAlive"] = "Manter aba ativa em segundo plano"
LOC["pt_BR"]["keepAliveHint"] = "Reproduz áudio silencioso para não desacelerar ao trocar de aba. Mantenha a aba do Fab aberta."
LOC["ru"]["keepAlive"] = "Держать вкладку активной"
LOC["ru"]["keepAliveHint"] = "Воспроизводит тихий звук, чтобы импорт не замедлялся в фоне. Держите вкладку Fab открытой."
LOC["it"]["keepAlive"] = "Mantieni scheda attiva"
LOC["it"]["keepAliveHint"] = "Riproduce audio silenzioso per non rallentare il cambio scheda. Tieni aperta la scheda Fab."
LOC["pl"]["keepAlive"] = "Utrzymuj kartę aktywną"
LOC["pl"]["keepAliveHint"] = "Odtwarza cichy dźwięk, by import nie zwalniał w tle. Pozostaw kartę Fab otwartą."
LOC["tr"]["keepAlive"] = "Sekmeyi arka planda etkin tut"
LOC["tr"]["keepAliveHint"] = "Sekme değiştirince içe aktarmanın yavaşlamaması için sessiz ses çalar. Fab sekmesini açık tutun."

# 手动重试失败
EN["retryFailed"] = "Retry failed"
EN["retryFailedCount"] = "Retry failed ({0})"
EN["retryFailedHint"] = "Retry all failed items"
EN["stRetryFailedRun"] = "Retrying {0} failed item(s)…"
EN["stRetryFailedDone"] = "Retry done — {0} saved, {1} still failed."
LOC["zh_CN"]["retryFailed"] = "重试失败"
LOC["zh_CN"]["retryFailedCount"] = "重试失败（{0}）"
LOC["zh_CN"]["retryFailedHint"] = "重新尝试所有失败的资源"
LOC["zh_CN"]["stRetryFailedRun"] = "正在重试 {0} 个失败资源…"
LOC["zh_CN"]["stRetryFailedDone"] = "重试完成：{0} 个已保存，{1} 个仍失败"
LOC["zh_TW"]["retryFailed"] = "重試失敗"
LOC["zh_TW"]["retryFailedCount"] = "重試失敗（{0}）"
LOC["zh_TW"]["retryFailedHint"] = "重新嘗試所有失敗的資源"
LOC["zh_TW"]["stRetryFailedRun"] = "正在重試 {0} 個失敗資源…"
LOC["zh_TW"]["stRetryFailedDone"] = "重試完成：{0} 個已儲存，{1} 個仍失敗"
LOC["ja"]["retryFailed"] = "失敗を再試行"
LOC["ja"]["retryFailedCount"] = "失敗を再試行（{0}）"
LOC["ja"]["retryFailedHint"] = "失敗したすべての項目を再試行"
LOC["ja"]["stRetryFailedRun"] = "{0} 件の失敗を再試行中…"
LOC["ja"]["stRetryFailedDone"] = "再試行完了：{0} 件保存、{1} 件仍失敗"
LOC["ko"]["retryFailed"] = "실패 재시도"
LOC["ko"]["retryFailedCount"] = "실패 재시도({0})"
LOC["ko"]["retryFailedHint"] = "실패한 항목 모두 다시 시도"
LOC["ko"]["stRetryFailedRun"] = "실패 {0}개 재시도 중…"
LOC["ko"]["stRetryFailedDone"] = "재시도 완료 — {0}개 저장, {1}개 실패."
LOC["fr"]["retryFailed"] = "Réessayer les échecs"
LOC["fr"]["retryFailedCount"] = "Réessayer ({0})"
LOC["fr"]["retryFailedHint"] = "Réessayer tous les éléments en échec"
LOC["fr"]["stRetryFailedRun"] = "Nouvel essai de {0} élément(s) en échec…"
LOC["fr"]["stRetryFailedDone"] = "Terminé — {0} enregistrés, {1} encore en échec."
LOC["de"]["retryFailed"] = "Fehler wiederholen"
LOC["de"]["retryFailedCount"] = "Fehler wiederholen ({0})"
LOC["de"]["retryFailedHint"] = "Alle fehlgeschlagenen erneut versuchen"
LOC["de"]["stRetryFailedRun"] = "{0} fehlgeschlagene werden wiederholt…"
LOC["de"]["stRetryFailedDone"] = "Fertig — {0} gespeichert, {1} weiterhin fehlgeschlagen."
LOC["es"]["retryFailed"] = "Reintentar fallidos"
LOC["es"]["retryFailedCount"] = "Reintentar fallidos ({0})"
LOC["es"]["retryFailedHint"] = "Reintentar todos los elementos fallidos"
LOC["es"]["stRetryFailedRun"] = "Reintentando {0} elemento(s) fallidos…"
LOC["es"]["stRetryFailedDone"] = "Hecho — {0} guardados, {1} siguen fallando."
LOC["pt_BR"]["retryFailed"] = "Tentar falhas"
LOC["pt_BR"]["retryFailedCount"] = "Tentar falhas ({0})"
LOC["pt_BR"]["retryFailedHint"] = "Tentar novamente todos os itens com falha"
LOC["pt_BR"]["stRetryFailedRun"] = "Tentando {0} item(ns) com falha…"
LOC["pt_BR"]["stRetryFailedDone"] = "Concluído — {0} salvos, {1} ainda falham."
LOC["ru"]["retryFailed"] = "Повторить ошибки"
LOC["ru"]["retryFailedCount"] = "Повторить ошибки ({0})"
LOC["ru"]["retryFailedHint"] = "Повторить все неудачные элементы"
LOC["ru"]["stRetryFailedRun"] = "Повтор {0} неудачных элементов…"
LOC["ru"]["stRetryFailedDone"] = "Готово — {0} сохранено, {1} всё ещё с ошибкой."
LOC["it"]["retryFailed"] = "Riprova falliti"
LOC["it"]["retryFailedCount"] = "Riprova falliti ({0})"
LOC["it"]["retryFailedHint"] = "Riprova tutti gli elementi falliti"
LOC["it"]["stRetryFailedRun"] = "Nuovo tentativo di {0} elemento/i fallito/i…"
LOC["it"]["stRetryFailedDone"] = "Fatto — {0} salvati, {1} ancora falliti."
LOC["pl"]["retryFailed"] = "Ponów nieudane"
LOC["pl"]["retryFailedCount"] = "Ponów nieudane ({0})"
LOC["pl"]["retryFailedHint"] = "Ponów próbę wszystkich nieudanych"
LOC["pl"]["stRetryFailedRun"] = "Ponawianie {0} nieudanych…"
LOC["pl"]["stRetryFailedDone"] = "Gotowe — {0} zapisane, {1} nadal nieudane."
LOC["tr"]["retryFailed"] = "Başarısızları yeniden dene"
LOC["tr"]["retryFailedCount"] = "Başarısızları yeniden dene ({0})"
LOC["tr"]["retryFailedHint"] = "Tüm başarısız öğeleri yeniden dene"
LOC["tr"]["stRetryFailedRun"] = "{0} başarısız öğe yeniden deneniyor…"
LOC["tr"]["stRetryFailedDone"] = "Tamam — {0} kaydedilen, {1} hâlâ başarısız."

BASE = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(BASE, "_locales")
os.makedirs(root, exist_ok=True)

def merged_table(table):
    m = collections.OrderedDict(EN)
    m.update(table)
    return m

def write_locale(name, table):
    d = os.path.join(root, name)
    os.makedirs(d, exist_ok=True)
    payload = collections.OrderedDict((k, {"message": v}) for k, v in table.items())
    with open(os.path.join(d, "messages.json"), "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")
    return len(table)

n_en = write_locale("en", EN)
missing = []
for name, table in LOC.items():
    write_locale(name, merged_table(table))
    gaps = [k for k in EN if k not in table]
    missing.append((name, len(table), gaps))

print("en:", n_en, "keys")
for name, cnt, gaps in missing:
    print(f"{name}: {cnt} overrides" + (f", falls back for {len(gaps)}: {gaps}" if gaps else ""))

# ---------------------------------------------------------------------------
# 运行时词典：由本脚本生成 i18n.js（站点语言可能在浏览器语言之外，必须自带全量词典）
# ---------------------------------------------------------------------------
all_tables = collections.OrderedDict()
all_tables["en"] = collections.OrderedDict(EN)
for name, table in LOC.items():
    all_tables[name] = merged_table(table)

dict_js = json.dumps(all_tables, ensure_ascii=False, indent=2)
# JSON 里的花括号占位符 {0} 会被当作文本保留，交给 JS 的 replace 处理，无需转义

i18n_js = '''/* 由 build-locales.py 生成，勿手改；改文案请改脚本后重跑。
 * 语言来源按优先级：页面 <html lang> / data-lang / data-locale → navigator.language → en
 * 因为站点（Fab）自带语言切换，可能与浏览器 UI 语言不同，所以词典随扩展内置。 */
(() => {
  "use strict";
  if (window.__fabI18n) return;

  const DICT = __DICT__;

  const BCP47 = {
    en: "en", zh_CN: "zh-CN", zh_TW: "zh-TW", ja: "ja", ko: "ko", fr: "fr",
    de: "de", es: "es", pt_BR: "pt-BR", ru: "ru", it: "it", pl: "pl", tr: "tr",
  };

  function norm(tag) {
    if (!tag) return null;
    const s = String(tag).toLowerCase().replace(/_/g, "-").trim();
    if (!s) return null;
    if (s.startsWith("zh")) return /(tw|hk|mo|hant)/.test(s) ? "zh_TW" : "zh_CN";
    if (s.startsWith("pt")) return "pt_BR";
    const head = s.split("-")[0];
    return Object.prototype.hasOwnProperty.call(DICT, head) ? head : null;
  }

  function detect() {
    const el = document.documentElement;
    const cands = [
      el.getAttribute("lang"),
      el.getAttribute("data-lang"),
      el.getAttribute("data-locale"),
      el.getAttribute("data-language"),
      navigator.language,
      "en",
    ];
    for (const c of cands) {
      const k = norm(c);
      if (k) return k;
    }
    return "en";
  }

  let current = detect();

  const t = (key, ...args) => {
    const table = DICT[current] || DICT.en;
    const raw = table[key] || DICT.en[key] || key;
    return String(raw).replace(/\\{(\\d+)\\}/g, (m, i) => (args[Number(i)] == null ? "" : String(args[Number(i)])));
  };

  const num = (n) => {
    try { return new Intl.NumberFormat(BCP47[current] || "en").format(n || 0); }
    catch (e) { return String(n || 0); }
  };

  window.__fabI18n = {
    t, num, detect, norm,
    get locale() { return current; },
    get bcp47() { return BCP47[current] || "en"; },
    get locales() { return Object.keys(DICT); },
    setLocale(k) {
      const key = norm(k);
      if (key && key !== current) { current = key; return true; }
      return false;
    },
    // 页面语言切换（Fab 走 SPA 时 <html lang> 会变）后同步；返回是否发生了变化
    sync() {
      const k = detect();
      if (k && k !== current) { current = k; return true; }
      return false;
    },
  };
})();
'''

i18n_js = i18n_js.replace("__DICT__", dict_js)
with open(os.path.join(BASE, "i18n.js"), "w", encoding="utf-8") as f:
    f.write(i18n_js)
print("i18n.js:", len(i18n_js), "bytes,", len(all_tables), "locales,", len(EN), "keys")

