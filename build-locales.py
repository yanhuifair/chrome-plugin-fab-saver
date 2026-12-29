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
    "scanned": "Scanned",

    "start": "Start save",
    "resume": "Resume save",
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
    "stCheckingNew": "Checking for new listings…",
    "stNewSaved": "{0} new saved this run",
    "stUpToDate": "No new listings — up to date",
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
    "reset": "重置进度", "resetConfirm": "清空扫描进度与入库记录并从头开始？",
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
    "reset": "重設進度", "resetConfirm": "清除掃描進度與入庫紀錄並從頭開始？",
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
    "reset": "進捗をリセット", "resetConfirm": "スキャン進捗と取り込み履歴を消して最初からやり直しますか？",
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
    "reset": "진행 초기화", "resetConfirm": "스캔 진행과 가져오기 기록을 지우고 처음부터 시작할까요?",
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
    "reset": "Réinitialiser", "resetConfirm": "Effacer la progression du scan et l'historique d'import, puis recommencer ?",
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
    "reset": "Fortschritt löschen", "resetConfirm": "Scanfortschritt und Importverlauf löschen und neu beginnen?",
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
    "reset": "Reiniciar progreso", "resetConfirm": "¿Borrar el progreso del escaneo y el historial de importación y empezar de cero?",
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
    "reset": "Zerar progresso", "resetConfirm": "Limpar o progresso da varredura e o histórico de importação e começar de novo?",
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
    "reset": "Сбросить прогресс", "resetConfirm": "Очистить прогресс сканирования и историю импорта и начать заново?",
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
    "reset": "Azzera progresso", "resetConfirm": "Cancellare il progresso della scansione e la cronologia di importazione e ricominciare?",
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
    "reset": "Wyczyść postęp", "resetConfirm": "Wyczyścić postęp skanowania i historię importu i zacząć od nowa?",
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
    "reset": "İlerlemeyi sıfırla", "resetConfirm": "Tarama ilerlemesi ve içe aktarma geçmişi silinip baştan başlansın mı?",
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

# 增量检查 / 完成提示
LOC["zh_CN"]["stCheckingNew"] = "正在检查新资源…"
LOC["zh_CN"]["stNewSaved"] = "本次新入库 {0} 个"
LOC["zh_CN"]["stUpToDate"] = "没有新资源，已是最新"
LOC["zh_TW"]["stCheckingNew"] = "正在檢查新資源…"
LOC["zh_TW"]["stNewSaved"] = "本次新入庫 {0} 個"
LOC["zh_TW"]["stUpToDate"] = "沒有新資源，已是最新"
LOC["ja"]["stCheckingNew"] = "新着リストを確認中…"
LOC["ja"]["stNewSaved"] = "今回 {0} 件を新規保存"
LOC["ja"]["stUpToDate"] = "新しいリストはありません（最新）"
LOC["ko"]["stCheckingNew"] = "새 항목 확인 중…"
LOC["ko"]["stNewSaved"] = "이번 실행에서 {0}개 새로 저장됨"
LOC["ko"]["stUpToDate"] = "새 항목 없음 — 최신 상태"
LOC["fr"]["stCheckingNew"] = "Recherche de nouvelles ressources…"
LOC["fr"]["stNewSaved"] = "{0} nouvelles ressources enregistrées"
LOC["fr"]["stUpToDate"] = "Aucune nouvelle ressource — à jour"
LOC["de"]["stCheckingNew"] = "Suche nach neuen Einträgen…"
LOC["de"]["stNewSaved"] = "{0} neue in diesem Lauf gespeichert"
LOC["de"]["stUpToDate"] = "Keine neuen Einträge — aktuell"
LOC["es"]["stCheckingNew"] = "Buscando nuevos recursos…"
LOC["es"]["stNewSaved"] = "{0} nuevos guardados en esta ejecución"
LOC["es"]["stUpToDate"] = "Sin recursos nuevos — al día"
LOC["pt_BR"]["stCheckingNew"] = "Verificando novos itens…"
LOC["pt_BR"]["stNewSaved"] = "{0} novos salvos nesta execução"
LOC["pt_BR"]["stUpToDate"] = "Nenhum item novo — tudo atualizado"
LOC["ru"]["stCheckingNew"] = "Проверка новых ресурсов…"
LOC["ru"]["stNewSaved"] = "Сохранено новых за запуск: {0}"
LOC["ru"]["stUpToDate"] = "Новых ресурсов нет — всё актуально"
LOC["it"]["stCheckingNew"] = "Controllo di nuovi elementi…"
LOC["it"]["stNewSaved"] = "{0} nuovi salvati in questa esecuzione"
LOC["it"]["stUpToDate"] = "Nessun nuovo elemento — aggiornato"
LOC["pl"]["stCheckingNew"] = "Sprawdzanie nowych pozycji…"
LOC["pl"]["stNewSaved"] = "Zapisano nowych w tym uruchomieniu: {0}"
LOC["pl"]["stUpToDate"] = "Brak nowych pozycji — wszystko aktualne"
LOC["tr"]["stCheckingNew"] = "Yeni öğeler kontrol ediliyor…"
LOC["tr"]["stNewSaved"] = "Bu çalıştırmada {0} yeni kaydedildi"
LOC["tr"]["stUpToDate"] = "Yeni öğe yok — güncel"

# 每日自动检查（开关 + 完成提示）
EN["dailyCheck"] = "Daily limited-time check"
EN["dailyCheckHint"] = "Checks once a day for new free listings and rechecks items skipped as paid. Opens a background Fab tab if needed; Chrome must be running."
EN["stDailyChecking"] = "Daily check…"
EN["stDailyDone"] = "Daily check — {0} new saved"
EN["stDailyNoNew"] = "Daily check — nothing new"
LOC["zh_CN"]["dailyCheck"] = "每日自动检查限时免费"
LOC["zh_CN"]["dailyCheckHint"] = "每天自动检查新上架的免费资源，并复查之前跳过的资源。必要时会后台打开 Fab 标签页；需保持 Chrome 运行。"
LOC["zh_CN"]["stDailyChecking"] = "每日检查中…"
LOC["zh_CN"]["stDailyDone"] = "每日检查完成：新入库 {0} 个"
LOC["zh_CN"]["stDailyNoNew"] = "每日检查完成：没有新资源"
LOC["zh_TW"]["dailyCheck"] = "每日自動檢查限時免費"
LOC["zh_TW"]["dailyCheckHint"] = "每天自動檢查新上架的免費資源，並複查先前略過的資源。必要時會在背景開啟 Fab 分頁；需保持 Chrome 執行。"
LOC["zh_TW"]["stDailyChecking"] = "每日檢查中…"
LOC["zh_TW"]["stDailyDone"] = "每日檢查完成：新入庫 {0} 個"
LOC["zh_TW"]["stDailyNoNew"] = "每日檢查完成：沒有新資源"
LOC["ja"]["dailyCheck"] = "毎日の限定無料チェック"
LOC["ja"]["dailyCheckHint"] = "毎日、新着の無料リストと以前スキップした項目を再確認します。必要なら Fab タブをバックグラウンドで開きます。Chrome の実行が必要です。"
LOC["ja"]["stDailyChecking"] = "毎日チェック中…"
LOC["ja"]["stDailyDone"] = "毎日チェック完了 — {0} 件を新規保存"
LOC["ja"]["stDailyNoNew"] = "毎日チェック完了 — 新着なし"
LOC["ko"]["dailyCheck"] = "매일 한정 무료 확인"
LOC["ko"]["dailyCheckHint"] = "매일 새 무료 항목과 이전에 건너뛴 항목을 다시 확인합니다. 필요하면 Fab 탭을 백그라운드로 엽니다. Chrome이 실행 중이어야 합니다."
LOC["ko"]["stDailyChecking"] = "매일 확인 중…"
LOC["ko"]["stDailyDone"] = "매일 확인 완료 — {0}개 새로 저장"
LOC["ko"]["stDailyNoNew"] = "매일 확인 완료 — 새 항목 없음"
LOC["fr"]["dailyCheck"] = "Vérification quotidienne des offres limitées"
LOC["fr"]["dailyCheckHint"] = "Vérifie chaque jour les nouvelles ressources gratuites et réexamine celles ignorées. Ouvre un onglet Fab en arrière-plan si nécessaire ; Chrome doit rester ouvert."
LOC["fr"]["stDailyChecking"] = "Vérification quotidienne…"
LOC["fr"]["stDailyDone"] = "Vérification terminée — {0} nouvelles ressources enregistrées"
LOC["fr"]["stDailyNoNew"] = "Vérification terminée — rien de nouveau"
LOC["de"]["dailyCheck"] = "Täglicher Check für zeitlich begrenzt kostenlose Assets"
LOC["de"]["dailyCheckHint"] = "Prüft täglich neue kostenlose Listings und überprüft zuvor übersprungene erneut. Öffnet bei Bedarf einen Fab-Tab im Hintergrund; Chrome muss laufen."
LOC["de"]["stDailyChecking"] = "Täglicher Check…"
LOC["de"]["stDailyDone"] = "Täglicher Check abgeschlossen — {0} neu gespeichert"
LOC["de"]["stDailyNoNew"] = "Täglicher Check abgeschlossen — nichts Neues"
LOC["es"]["dailyCheck"] = "Comprobación diaria de ofertas temporales"
LOC["es"]["dailyCheckHint"] = "Comprueba cada día los nuevos recursos gratuitos y vuelve a revisar los omitidos. Abre una pestaña de Fab en segundo plano si hace falta; Chrome debe estar abierto."
LOC["es"]["stDailyChecking"] = "Comprobación diaria…"
LOC["es"]["stDailyDone"] = "Comprobación diaria — {0} nuevos guardados"
LOC["es"]["stDailyNoNew"] = "Comprobación diaria — sin novedades"
LOC["pt_BR"]["dailyCheck"] = "Verificação diária de gratuidade por tempo limitado"
LOC["pt_BR"]["dailyCheckHint"] = "Verifica diariamente novos itens gratuitos e reaponta os ignorados. Abre uma aba do Fab em segundo plano se necessário; o Chrome precisa estar em execução."
LOC["pt_BR"]["stDailyChecking"] = "Verificação diária…"
LOC["pt_BR"]["stDailyDone"] = "Verificação diária — {0} novos salvos"
LOC["pt_BR"]["stDailyNoNew"] = "Verificação diária — nenhum item novo"
LOC["ru"]["dailyCheck"] = "Ежедневная проверка временно бесплатных"
LOC["ru"]["dailyCheckHint"] = "Ежедневно проверяет новые бесплатные ресурсы и повторно проверяет пропущенные. При необходимости открывает вкладку Fab в фоне; Chrome должен быть запущен."
LOC["ru"]["stDailyChecking"] = "Ежедневная проверка…"
LOC["ru"]["stDailyDone"] = "Ежедневная проверка завершена — сохранено {0}"
LOC["ru"]["stDailyNoNew"] = "Ежедневная проверка завершена — новых нет"
LOC["it"]["dailyCheck"] = "Controllo giornaliero degli elementi a tempo limitato"
LOC["it"]["dailyCheckHint"] = "Controlla ogni giorno i nuovi elementi gratuiti e ricontrolla quelli saltati. Apre una scheda Fab in background se necessario; Chrome deve essere in esecuzione."
LOC["it"]["stDailyChecking"] = "Controllo giornaliero…"
LOC["it"]["stDailyDone"] = "Controllo giornaliero — {0} nuovi salvati"
LOC["it"]["stDailyNoNew"] = "Controllo giornaliero — nessuna novità"
LOC["pl"]["dailyCheck"] = "Codzienne sprawdzanie ofert czasowych"
LOC["pl"]["dailyCheckHint"] = "Codziennie sprawdza nowe darmowe pozycje i ponownie sprawdza pominięte. W razie potrzeby otwiera kartę Fab w tle; Chrome musi działać."
LOC["pl"]["stDailyChecking"] = "Codzienne sprawdzanie…"
LOC["pl"]["stDailyDone"] = "Codzienne sprawdzanie zakończone — zapisano {0} nowych"
LOC["pl"]["stDailyNoNew"] = "Codzienne sprawdzanie zakończone — brak nowych"
LOC["tr"]["dailyCheck"] = "Günlük sınırlı ücretsiz kontrolü"
LOC["tr"]["dailyCheckHint"] = "Her gün yeni ücretsiz öğeleri kontrol eder ve atlananları yeniden inceler. Gerekiyorsa arka planda bir Fab sekmesi açar; Chrome'un çalışması gerekir."
LOC["tr"]["stDailyChecking"] = "Günlük kontrol…"
LOC["tr"]["stDailyDone"] = "Günlük kontrol tamamlandı — {0} yeni kaydedildi"
LOC["tr"]["stDailyNoNew"] = "Günlük kontrol tamamlandı — yeni öğe yok"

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

# 统计卡片：已扫描（与“已保存”分开）
LOC["zh_CN"]["scanned"] = "已扫描"
LOC["zh_TW"]["scanned"] = "已掃描"
LOC["ja"]["scanned"] = "スキャン済み"
LOC["ko"]["scanned"] = "스캔됨"
LOC["fr"]["scanned"] = "Analysés"
LOC["de"]["scanned"] = "Gescannt"
LOC["es"]["scanned"] = "Escaneados"
LOC["pt_BR"]["scanned"] = "Digitalizados"
LOC["ru"]["scanned"] = "Просканировано"
LOC["it"]["scanned"] = "Analizzati"
LOC["pl"]["scanned"] = "Przeskanowano"
LOC["tr"]["scanned"] = "Taranan"

# 保活音频被自动播放策略拦截时的提示（1.1.18 新增）
EN["stKeepAliveBlocked"] = "The browser blocked the silent keep-alive audio. Click or press a key once on this tab so Chrome won't throttle the background import."
LOC["zh_CN"]["stKeepAliveBlocked"] = "浏览器阻止了静音保活音频。在本标签页上点击一下或按一次键，Chrome 才不会对后台入库降速。"
LOC["zh_TW"]["stKeepAliveBlocked"] = "瀏覽器阻止了靜音保活音訊。在此分頁上點擊一下或按一次鍵，Chrome 才不會對背景入庫降速。"
LOC["ja"]["stKeepAliveBlocked"] = "ブラウザがサイレントの維持音声をブロックしました。このタブで一度クリックまたはキーを押すと、Chrome がバックグラウンドの取り込みを速度制限しなくなります。"
LOC["ko"]["stKeepAliveBlocked"] = "브라우저가 무음 유지 오디오를 차단했습니다. 이 탭을 한 번 클릭하거나 키를 누르면 Chrome이 백그라운드 가져오기를 속도 제한하지 않습니다."
LOC["fr"]["stKeepAliveBlocked"] = "Le navigateur a bloqué l'audio de maintien silencieux. Cliquez ou appuyez sur une touche une fois dans cet onglet pour que Chrome ne ralentisse pas l'importation en arrière-plan."
LOC["de"]["stKeepAliveBlocked"] = "Der Browser hat den stillen Halte-Audio blockiert. Klicke oder drücke einmal eine Taste in diesem Tab, damit Chrome den Import im Hintergrund nicht drosselt."
LOC["es"]["stKeepAliveBlocked"] = "El navegador bloqueó el audio de mantenimiento silencioso. Haz clic o pulsa una tecla una vez en esta pestaña para que Chrome no reduzca la velocidad de la importación en segundo plano."
LOC["pt_BR"]["stKeepAliveBlocked"] = "O navegador bloqueou o áudio silencioso de manutenção. Clique ou pressione uma tecla uma vez nesta aba para o Chrome não limitar a importação em segundo plano."
LOC["ru"]["stKeepAliveBlocked"] = "Браузер заблокировал тихий звук поддержания активности. Один раз кликните или нажмите клавишу на этой вкладке, чтобы Chrome не замедлял фоновый импорт."
LOC["it"]["stKeepAliveBlocked"] = "Il browser ha bloccato l'audio di mantenimento silenzioso. Fai clic o premi un tasto una volta in questa scheda perché Chrome non riduca la velocità dell'importazione in background."
LOC["pl"]["stKeepAliveBlocked"] = "Przeglądarka zablokowała cichy dźwięk podtrzymujący aktywność. Kliknij lub naciśnij klawisz raz na tej karcie, aby Chrome nie ograniczał prędkości importu w tle."
LOC["tr"]["stKeepAliveBlocked"] = "Tarayıcı sessiz canlı tutma sesini engelledi. Chrome arka plandaki içe aktarmayı yavaşlatmasın için bu sekmede bir kez tıklayın veya bir tuşa basın."

# 移除废弃键 "added"：1.1.13 起 Saved 已改为本次扫描计数，代码不再引用该键
del EN["added"]
for _loc_table in LOC.values():
    _loc_table.pop("added", None)

# 数据悬停提示：写明每个显示数字的来源与口径（1.1.18）
EN["tipSaved"] = "Resources newly added to your Fab library during the current scan; each add is confirmed by the server. Already-owned, non-free and failed items are not counted."
EN["tipScanned"] = "Free listings examined during the current scan: +24 for every search results page fetched, including entries already in the local history that are skipped without extra requests. Resets when a new scan starts, the scope changes, or progress is reset."
EN["tipFailed"] = "Listings whose add failed and are waiting to be retried. “Retry failed” adds them all again; each success lowers this count. Transient network and rate-limit failures are retried automatically."
EN["tipProgress"] = "Progress bar = new saves this scan ÷ estimated catalogue size for the selected scope ({0} Megascans / {1} all free)."
EN["tipScope"] = "Megascans: only the Quixel Megascans seller. All free: every free listing on Fab, including limited-time free items."
EN["tipRate"] = "Target add rate in items per minute (20–100). When rate-limited the extension waits and lowers the rate automatically; the next run starts from this setting again. The measured speed shown while running comes from recent successful adds."
EN["tipStatus"] = "Current run state. The figure on the right is the estimated time left, based on the measured speed and the remaining catalogue."

LOC["zh_CN"]["tipSaved"] = "本次扫描新成功入库的资源数；每条均由服务器确认入库。已拥有、非免费和失败的条目不计入。"
LOC["zh_CN"]["tipScanned"] = "本次扫描检查过的免费资源条目数：每抓取一页搜索结果 +24，包含命中本地历史、无需额外请求即跳过的条目。新一轮扫描开始、切换范围或重置进度时清零。"
LOC["zh_CN"]["tipFailed"] = "入库失败、等待重试的条目数。“重试失败”会全部重新入库，每成功一条即减一；网络、限速等瞬时失败也会自动重试。"
LOC["zh_CN"]["tipProgress"] = "进度条 = 本次扫描新入库数 ÷ 所选范围的目录估算总量（{0} Megascans / {1} 全站免费）。"
LOC["zh_CN"]["tipScope"] = "Megascans：仅 Quixel Megascans 卖家。全站免费：Fab 上所有免费资源，含限时免费。"
LOC["zh_CN"]["tipRate"] = "目标入库速率（条/分钟，20–100）。被限速时会自动等待并降速，下次运行从设定值重新开始；运行中显示的速率按最近成功入库实测。"
LOC["zh_CN"]["tipStatus"] = "当前运行状态；右侧数字为按实测速率与剩余目录估算的剩余时间。"

LOC["zh_TW"]["tipSaved"] = "本次掃描新成功入庫的資源數；每筆均由伺服器確認入庫。已擁有、非免費和失敗的項目不計入。"
LOC["zh_TW"]["tipScanned"] = "本次掃描檢查過的免費資源項目數：每抓取一頁搜尋結果 +24，包含命中本地歷史、無需額外請求即跳過的項目。新一輪掃描開始、切換範圍或重設進度時清零。"
LOC["zh_TW"]["tipFailed"] = "入庫失敗、等待重試的項目數。“重試失敗”會全部重新入庫，每成功一筆即減一；網路、限速等瞬時失敗也會自動重試。"
LOC["zh_TW"]["tipProgress"] = "進度條 = 本次掃描新入庫數 ÷ 所選範圍的目錄估算總量（{0} Megascans / {1} 全站免費）。"
LOC["zh_TW"]["tipScope"] = "Megascans：僅 Quixel Megascans 賣家。全站免費：Fab 上所有免費資源，含限時免費。"
LOC["zh_TW"]["tipRate"] = "目標入庫速率（筆/分鐘，20–100）。被限速時會自動等待並降速，下次運行從設定值重新開始；運行中顯示的速率按最近成功入庫實測。"
LOC["zh_TW"]["tipStatus"] = "當前運行狀態；右側數字為按實測速率與剩餘目錄估算的剩餘時間。"

LOC["ja"]["tipSaved"] = "今回のスキャンで Fab ライブラリへ新規追加に成功したアセット数（1件ずつサーバーが確認）。既存所有・無料以外・失敗した項目は含みません。"
LOC["ja"]["tipScanned"] = "今回のスキャンで確認した無料リスト数：検索結果を1ページ取得するごとに+24。ローカル履歴があり追加リクエストなしでスキップされた項目も含まれます。新しいスキャンの開始、スコープ変更、リセットで0に戻ります。"
LOC["ja"]["tipFailed"] = "追加に失敗して再試行を待っている項目数。「失敗を再試行」ですべてを再追加します。成功するたびにこの数値は減ります。ネットワークやレート制限による一時的な失敗も自動で再試行されます。"
LOC["ja"]["tipProgress"] = "進捗バー = 今回の新規保存数 ÷ スコープのカタログ推定総数（Megascans {0} / 全体無料 {1}）。"
LOC["ja"]["tipScope"] = "Megascans：Quixel Megascans 出版社のみ。全体無料：Fab 上のすべての無料リスト（期間限定無料を含む）。"
LOC["ja"]["tipRate"] = "目標追加速度（件/分、20–100）。レート制限時は自動で待機して減速し、次の実行では設定値に戻ります。実行中の速度は直近の成功から実測した値です。"
LOC["ja"]["tipStatus"] = "現在の状態。右の数字は実測速度と残りカタログから推定した完了までの時間です。"

LOC["ko"]["tipSaved"] = "현재 스캔에서 Fab 라이브러리에 새로 추가된 에셋 수(각 추가를 서버가 확인). 이미 소유한 항목, 무료가 아닌 항목, 실패한 항목은 포함하지 않습니다."
LOC["ko"]["tipScanned"] = "현재 스캔에서 확인한 무료 목록 수: 검색 결과 한 페이지를 가져올 때마다 +24. 로컬 기록 때문에 추가 요청 없이 건너뛴 항목도 포함됩니다. 새 스캔 시작, 범위 변경, 초기화 시 0으로 돌아갑니다."
LOC["ko"]["tipFailed"] = "추가에 실패해 재시도를 기다리는 항목 수. ‘실패 재시도’로 모두 다시 추가하며 성공할 때마다 이 숫자가 줄어듭니다. 네트워크/속도 제한으로 인한 일시적 실패도 자동으로 재시도됩니다."
LOC["ko"]["tipProgress"] = "진행 표시줄 = 이번 스캔의 새로 저장한 수 ÷ 선택한 범위의 카탈로그 예상 총수(Megascans {0} / 전체 무료 {1})."
LOC["ko"]["tipScope"] = "Megascans: Quixel Megascans 판매자만. 전체 무료: Fab의 모든 무료 목록(한정 시간 무료 포함)."
LOC["ko"]["tipRate"] = "목표 추가 속도(건/분, 20–100). 속도 제한 시 자동으로 대기하며 속도를 낮추고, 다음 실행 때 이 설정값으로 돌아갑니다. 실행 중 표시되는 속도는 최근 성공 기준으로 측정한 값입니다."
LOC["ko"]["tipStatus"] = "현재 실행 상태; 오른쪽 숫자는 측정된 속도와 남은 카탈로그로 추정한 남은 시간입니다."

LOC["fr"]["tipSaved"] = "Ressources nouvellement ajoutées à votre bibliothèque Fab pendant l’analyse en cours ; chaque ajout est confirmé par le serveur. Les éléments déjà possédés, non gratuits ou en échec ne sont pas comptés."
LOC["fr"]["tipScanned"] = "Annonces gratuites examinées pendant l’analyse en cours : +24 par page de résultats chargée, y compris celles déjà dans l’historique local et ignorées sans requête supplémentaire. Remis à zéro au démarrage d’une nouvelle analyse, au changement de périmètre ou de réinitialisation."
LOC["fr"]["tipFailed"] = "Annonces dont l’ajout a échoué et attendent une nouvelle tentative. « Relancer les échecs » les replace toutes ; chaque succès réduit ce nombre. Les échecs réseau et de limitation de débit sont aussi relancés automatiquement."
LOC["fr"]["tipProgress"] = "Barre de progression = nouveaux ajouts de cette analyse ÷ taille estimée du catalogue du périmètre choisi ({0} Megascans / {1} tous gratuits)."
LOC["fr"]["tipScope"] = "Megascans : uniquement le vendeur Quixel Megascans. Tous gratuits : toutes les annonces gratuites de Fab, y compris les offres à durée limitée."
LOC["fr"]["tipRate"] = "Vitesse d’ajout cible (éléments/min, 20–100). En cas de limitation, l’extension met en pause et réduit la vitesse automatiquement ; la prochaine reprise repart de ce réglage. La vitesse mesurée affichée vient des ajouts récents."
LOC["fr"]["tipStatus"] = "État de l’exécution en cours. La valeur à droite est le temps restant estimé, d’après la vitesse mesurée et le catalogue restant."

LOC["de"]["tipSaved"] = "In diesem Durchlauf neu zur Fab-Bibliothek hinzugefügte Assets; jede Hinzufügung ist vom Server bestätigt. Bereits vorhandene, nicht kostenlose und fehlgeschlagene Einträge zählen nicht mit."
LOC["de"]["tipScanned"] = "In diesem Durchlauf geprüfte kostenlose Listings: +24 pro geladener Suchseite, auch Einträge, die über den lokalen Verlauf ohne zusätzliche Anfragen übersprungen werden. Wird bei neuem Durchlauf, Range-Wechsel oder Reset auf null gesetzt."
LOC["de"]["tipFailed"] = "Listings, deren Hinzufügen fehlschlug und auf einen erneuten Versuch warten. „Fehler wiederholen“ fügt alle erneut hinzu; jeder Erfolg senkt diese Zahl. Vorübergehende Netzwerk- und Ratenlimit-Fehler werden automatisch wiederholt."
LOC["de"]["tipProgress"] = "Fortschrittsbalken = neu gespeicherte Einträge dieses Durchlaufs ÷ geschätzte Kataloggröße der gewählten Range ({0} Megascans / {1} alles kostenlos)."
LOC["de"]["tipScope"] = "Megascans: nur den Quixel-Megascans-Seller. Alles kostenlos: alle kostenlosen Listings auf Fab, auch zeitlich begrenzte."
LOC["de"]["tipRate"] = "Zielrate pro Minute (20–100). Bei Ratenlimit wartet die Extension automatisch und drosselt; der nächste Durchlauf startet wieder mit dieser Einstellung. Die angezeigte gemessene Geschwindigkeit stammt aus den letzten erfolgreichen Hinzufügungen."
LOC["de"]["tipStatus"] = "Aktueller Status. Die rechte Zahl ist die restliche Zeit, geschätzt aus gemessener Geschwindigkeit und übrigem Katalog."

LOC["es"]["tipSaved"] = "Recursos recién añadidos a tu biblioteca Fab durante el análisis actual; cada adición queda confirmada por el servidor. No se cuentan los ya poseídos, los no gratuitos ni los fallidos."
LOC["es"]["tipScanned"] = "Fichas gratuitas examinadas durante el análisis actual: +24 por cada página de resultados cargada, incluidas las ya registradas en el historial local que se omiten sin peticiones extra. Se reinicia al iniciar un análisis nuevo, al cambiar de alcance o al restablecer el progreso."
LOC["es"]["tipFailed"] = "Fichas cuyo añadido falló y esperan reintento. «Reintentar fallidos» las vuelve a añadir todas; cada éxito reduce este número. Los fallos transitorios de red y de límite de velocidad también se reintentan automáticamente."
LOC["es"]["tipProgress"] = "Barra de progreso = añadidos nuevos de este análisis ÷ tamaño estimado del catálogo del alcance elegido ({0} Megascans / {1} todos gratis)."
LOC["es"]["tipScope"] = "Megascans: solo el vendedor Quixel Megascans. Todos gratis: todas las fichas gratuitas de Fab, incluidas las de tiempo limitado."
LOC["es"]["tipRate"] = "Velocidad objetivo de adición (fichas/min, 20–100). Si hay límite de velocidad, la extensión hace una pausa y la reduce automáticamente; la próxima ejecución vuelve a este ajuste. La velocidad medida que se muestra proviene de las adiciones recientes."
LOC["es"]["tipStatus"] = "Estado de la ejecución. La cifra de la derecha es el tiempo restante estimado según la velocidad medida y el catálogo pendiente."

LOC["pt_BR"]["tipSaved"] = "Recursos recém-adicionados à sua biblioteca Fab durante a verificação atual; cada adição é confirmada pelo servidor. Itens já possuídos, não gratuitos e com falha não são contados."
LOC["pt_BR"]["tipScanned"] = "Itens gratuitos verificados na verificação atual: +24 por página de resultados carregada, incluindo os já no histórico local e pulados sem requisições extras. Zera ao iniciar uma nova verificação, ao mudar o escopo ou ao redefinir o progresso."
LOC["pt_BR"]["tipFailed"] = "Itens cuja adição falhou e aguardam nova tentativa. «Tentar falhas novamente» os reenvia todos; cada sucesso reduz este número. Falhas transitórias de rede e de limite de velocidade também são retentadas automaticamente."
LOC["pt_BR"]["tipProgress"] = "Barra de progresso = novos salvos nesta verificação ÷ tamanho estimado do catálogo do escopo escolhido ({0} Megascans / {1} todos grátis)."
LOC["pt_BR"]["tipScope"] = "Megascans: apenas o vendedor Quixel Megascans. Todos grátis: todos os itens gratuitos da Fab, incluindo ofertas por tempo limitado."
LOC["pt_BR"]["tipRate"] = "Taxa alvo de adição (itens/min, 20–100). Em limite de velocidade, a extensão faz uma pausa e a reduz automaticamente; a próxima execução volta a esta configuração. A velocidade medida exibida vem das adições recentes."
LOC["pt_BR"]["tipStatus"] = "Estado da execução. O número à direita é o tempo restante estimado pela velocidade medida e pelo catálogo restante."

LOC["ru"]["tipSaved"] = "Ресурсы, вновь добавленные в вашу библиотеку Fab во время текущего сканирования; каждое добавление подтверждено сервером. Уже имеющиеся, платные и завершившиеся ошибкой записи не учитываются."
LOC["ru"]["tipScanned"] = "Бесплатные записи, просмотренные во время текущего сканирования: +24 за каждую загруженную страницу результатов, включая записи, уже имеющиеся в локальной истории и пропускаемые без дополнительных запросов. Сбрасывается при новом сканировании, смене области или сбросе прогресса."
LOC["ru"]["tipFailed"] = "Записи, добавление которых не удалось и которые ждут повтора. «Повторить ошибки» добавит их снова; каждый успех уменьшает этот счётчик. Временные сетевые сбои и ограничения скорости тоже повторяются автоматически."
LOC["ru"]["tipProgress"] = "Полоса прогресса = новые сохранения этого сканирования ÷ оценка размера каталога выбранной области ({0} Megascans / {1} всё бесплатное)."
LOC["ru"]["tipScope"] = "Megascans: только продавец Quixel Megascans. Всё бесплатное: все бесплатные записи Fab, включая ограниченные по времени предложения."
LOC["ru"]["tipRate"] = "Целевая скорость добавления (записей/мин, 20–100). При ограничении скорости расширение делает паузу и автоматически её снижает; следующий запуск начинается с этой настройки. Показанная измеренная скорость берётся из последних успешных добавлений."
LOC["ru"]["tipStatus"] = "Текущее состояние запуска. Число справа — расчётное оставшееся время по измеренной скорости и остатку каталога."

LOC["it"]["tipSaved"] = "Risorse appena aggiunte alla tua libreria Fab durante la scansione corrente; ogni aggiunta è confermata dal server. Gli elementi già posseduti, non gratuiti e falliti non sono contati."
LOC["it"]["tipScanned"] = "Voci gratuite esaminate durante la scansione corrente: +24 per ogni pagina di risultati caricata, incluse quelle già nella cronologia locale e saltate senza richieste extra. Si azzera all’avvio di una nuova scansione, al cambio di ambito o al reset dei progressi."
LOC["it"]["tipFailed"] = "Voci il cui inserimento è fallito e sono in attesa di un nuovo tentativo. «Riprova falliti» le reinserisce tutte; ogni successo riduce questo numero. Anche i fallimenti transitori di rete e di limite di velocità vengono ritentati automaticamente."
LOC["it"]["tipProgress"] = "Barra di avanzamento = nuovi salvataggi di questa scansione ÷ dimensione stimata del catalogo dell’ambito scelto ({0} Megascans / {1} tutti gratuiti)."
LOC["it"]["tipScope"] = "Megascans: solo il venditore Quixel Megascans. Tutti gratuiti: tutte le voci gratuite di Fab, incluse le offerte a tempo limitato."
LOC["it"]["tipRate"] = "Velocità target di aggiunta (voci/min, 20–100). In caso di limite di velocità l’estensione mette in pausa e la riduce automaticamente; la prossima esecuzione riparte da questa impostazione. La velocità misurata mostrata deriva dalle aggiunte recenti."
LOC["it"]["tipStatus"] = "Stato corrente. Il numero a destra è il tempo restante stimato in base alla velocità misurata e al catalogo residuo."

LOC["pl"]["tipSaved"] = "Zasoby nowo dodane do biblioteki Fab podczas bieżącego skanowania; każde dodanie jest potwierdzane przez serwer. Już posiadane, niebezpłatne i nieudane wpisy nie są liczone."
LOC["pl"]["tipScanned"] = "Bezpłatne wpisy sprawdzone podczas bieżącego skanowania: +24 za każdą wczytaną stronę wyników, łącznie z tymi, które są już w lokalnej historii i pomijane bez dodatkowych żądań. Zeruje się przy nowym skanowaniu, zmianie zakresu lub resecie postępu."
LOC["pl"]["tipFailed"] = "Wpisy, których dodanie nie powiodło się i czekają na ponowną próbę. «Ponów nieudane» doda je wszystkie ponownie; każdy sukces zmniejsza tę liczbę. Przechodzące błędy sieci i limity prędkości są też ponawiane automatycznie."
LOC["pl"]["tipProgress"] = "Pasek postępu = nowe zapisy tego skanowania ÷ szacowana wielkość katalogu wybranego zakresu ({0} Megascans / {1} wszystko za darmo)."
LOC["pl"]["tipScope"] = "Megascans: tylko sprzedawca Quixel Megascans. Wszystko za darmo: wszystkie bezpłatne wpisy na Fab, w tym oferty czasowe."
LOC["pl"]["tipRate"] = "Docelowa szybkość dodawania (wpisów/min, 20–100). Przy ograniczeniu szybkości rozszerzenie pauzuje i automatycznie ją obniża; kolejne uruchomienie zaczyna od tego ustawienia. Wyświetlana zmierzona szybkość pochodzi z ostatnich udanych dodań."
LOC["pl"]["tipStatus"] = "Bieżący stan uruchomienia. Liczba po prawej to szacowany pozostały czas na podstawie zmierzonej szybkości i pozostałego katalogu."

LOC["tr"]["tipSaved"] = "Bu taramada Fab kitaplığınıza yeni eklenen kaynaklar; her ekleme sunucu tarafından onaylanır. Zaten sahip olunanlar, ücretsiz olmayanlar ve başarısız olanlar sayılmaz."
LOC["tr"]["tipScanned"] = "Bu taramada incelenen ücretsiz ilanlar: yüklenen her sonuç sayfası için +24; yerel geçmişte olup ek istem yapılmadan atlananları da içerir. Yeni tarama başlatıldığında, kapsam değiştiğinde veya ilerleme sıfırlandığında sıfırlanır."
LOC["tr"]["tipFailed"] = "Eklenmesi başarısız olup yeniden deneme bekleyen ilanlar. «Başarısızları yeniden dene» tümünü yeniden dener; her başarı bu sayıyı azaltır. Geçici ağ ve hız sınırı hataları da otomatik olarak yeniden denenir."
LOC["tr"]["tipProgress"] = "İlerleme çubuğu = bu taramadaki yeni kaydedilenler ÷ seçilen kapsamın tahmini katalog büyüklüğü ({0} Megascans / {1} tümü ücretsiz)."
LOC["tr"]["tipScope"] = "Megascans: yalnızca Quixel Megascans satıcısı. Tüm ücretsiz: Fab'daki tüm ücretsiz ilanlar, süreyle sınırlı ücretsizler dahil."
LOC["tr"]["tipRate"] = "Hedef ekleme hızı (öğe/dakika, 20–100). Hız sınırı geldiğinde uzantı otomatik olarak bekler ve hızı düşürür; sonraki çalıştırma bu ayara döner. Çalışırken gösterilen ölçülen hız, son başarılı eklemelerden gelir."
LOC["tr"]["tipStatus"] = "Geçerli çalıştırma durumu. Sağdaki sayı, ölçülen hıza ve kalan kataloga göre tahmin edilen kalan süredir."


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

