import fs from "node:fs";
import path from "node:path";
import slugify, { slugifyWithCounter } from "@sindresorhus/slugify";
import { Parser } from "htmlparser2";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import { parse } from "yaml";
const legacySections = {"source":"https://github.com/openclaw/docs/tree/7b00a34430c474167dd248fb26b0c4828889a2e4/docs","pages":[{"routes":["install/railway","railway","platforms/railway"],"headings":{"one-click-deploy":{"zh-CN":"一键部署","zh-TW":"一鍵部署","ja-JP":"ワンクリックデプロイ","es":"implementación-con-un-solo-clic","pt-BR":"implantação-com-um-clique","ko":"원클릭-배포","de":"bereitstellung-mit-einem-klick","fr":"déploiement-en-un-clic","hi":"एक-क्लिक-डिप्लॉयमेंट","ar":"النشر-بنقرة-واحدة","it":"distribuzione-con-un-solo-clic","vi":"triển-khai-bằng-một-cú-nhấp","nl":"implementatie-met-één-klik","fa":"استقرار-تک‌کلیکی","tr":"tek-tıklamayla-dağıtım","uk":"розгортання-одним-клацанням","id":"deploy-sekali-klik","pl":"wdrożenie-jednym-kliknięciem","th":"การปรับใช้แบบคลิกเดียว","ru":"развертывание-в-один-клик"},"what-you-get":{"zh-CN":"你将获得","zh-TW":"你會獲得","ja-JP":"提供されるもの","es":"qué-se-obtiene","pt-BR":"o-que-você-obtém","ko":"제공되는-기능","de":"leistungsumfang","fr":"ce-que-vous-obtenez","hi":"आपको-क्या-मिलता-है","ar":"ما-الذي-ستحصل-عليه","it":"cosa-ottieni","vi":"những-gì-bạn-nhận-được","nl":"wat-je-krijgt","fa":"آنچه-دریافت-می‌کنید","tr":"sağlananlar","uk":"що-ви-отримуєте","id":"yang-anda-dapatkan","pl":"co-otrzymujesz","th":"สิ่งที่คุณจะได้รับ","ru":"что-вы-получите"},"connect-a-channel":{"zh-CN":"连接渠道","zh-TW":"連接頻道","ja-JP":"チャンネルを接続","es":"conectar-un-canal","pt-BR":"conecte-um-canal","ko":"채널-연결","de":"kanal-verbinden","fr":"connecter-un-canal","hi":"चैनल-कनेक्ट-करें","ar":"توصيل-قناة","it":"connetti-un-canale","vi":"kết-nối-một-kênh","nl":"een-kanaal-verbinden","fa":"اتصال-یک-کانال","tr":"kanal-bağlama","uk":"підключення-каналу","id":"hubungkan-saluran","pl":"połącz-kanał","th":"เชื่อมต่อช่องทาง","ru":"подключение-канала"},"backups-and-migration":{"zh-CN":"备份和迁移","zh-TW":"備份與移轉","ja-JP":"バックアップと移行","es":"copias-de-seguridad-y-migración","pt-BR":"backups-e-migração","ko":"백업-및-마이그레이션","de":"sicherungen-und-migration","fr":"sauvegardes-et-migration","hi":"बैकअप-और-माइग्रेशन","ar":"النسخ-الاحتياطية-والترحيل","it":"backup-e-migrazione","vi":"sao-lưu-và-di-chuyển","nl":"back-ups-en-migratie","fa":"پشتیبان‌گیری-و-مهاجرت","tr":"yedeklemeler-ve-geçiş","uk":"резервне-копіювання-та-міграція","id":"pencadangan-dan-migrasi","pl":"kopie-zapasowe-i-migracja","th":"การสำรองข้อมูลและการย้ายระบบ","ru":"резервное-копирование-и-миграция"},"next-steps":{"zh-CN":"后续步骤","zh-TW":"後續步驟","ja-JP":"次のステップ","es":"próximos-pasos","pt-BR":"próximas-etapas","ko":"다음-단계","de":"nächste-schritte","fr":"étapes-suivantes","hi":"अगले-चरण","ar":"الخطوات-التالية","it":"passaggi-successivi","vi":"các-bước-tiếp-theo","nl":"volgende-stappen","fa":"گام‌های-بعدی","tr":"sonraki-adımlar","uk":"наступні-кроки","id":"langkah-berikutnya","pl":"następne-kroki","th":"ขั้นตอนถัดไป","ru":"дальнейшие-действия"}},"components":{"deploy-the-template":{"zh-CN":"部署模板","zh-TW":"部署範本","ja-JP":"テンプレートをデプロイ","es":"implementar-la-plantilla","pt-BR":"implante-o-modelo","ko":"템플릿-배포","de":"vorlage-bereitstellen","fr":"déployer-le-modèle","hi":"टेम्पलेट-डिप्लॉय-करें","ar":"نشر-القالب","it":"distribuisci-il-modello","vi":"triển-khai-mẫu","nl":"het-sjabloon-implementeren","fa":"استقرار-قالب","tr":"şablonu-dağıtın","uk":"розгорніть-шаблон","id":"deploy-templat","pl":"wdróż-szablon","th":"ปรับใช้เทมเพลต","ru":"разверните-шаблон"},"add-a-volume":{"zh-CN":"添加卷","zh-TW":"新增磁碟區","ja-JP":"ボリュームを追加","es":"añadir-un-volumen","pt-BR":"adicione-um-volume","ko":"볼륨-추가","de":"volume-hinzufügen","fr":"ajouter-un-volume","hi":"वॉल्यूम-जोड़ें","ar":"إضافة-وحدة-تخزين","it":"aggiungi-un-volume","vi":"thêm-ổ-đĩa","nl":"een-volume-toevoegen","fa":"افزودن-یک-volume","tr":"birim-ekleyin","uk":"додайте-том","id":"tambahkan-volume","pl":"dodaj-wolumin","th":"เพิ่มวอลุ่ม","ru":"добавьте-том"},"set-variables":{"zh-CN":"设置变量","zh-TW":"設定變數","ja-JP":"変数を設定","es":"establecer-las-variables","pt-BR":"defina-as-variáveis","ko":"변수-설정","de":"variablen-festlegen","fr":"définir-les-variables","hi":"वेरिएबल-सेट-करें","ar":"تعيين-المتغيرات","it":"imposta-le-variabili","vi":"đặt-biến","nl":"variabelen-instellen","fa":"تنظیم-متغیرها","tr":"değişkenleri-ayarlayın","uk":"задайте-змінні","id":"atur-variabel","pl":"ustaw-zmienne","th":"ตั้งค่าตัวแปร","ru":"задайте-переменные"},"enable-public-networking":{"zh-CN":"启用公共网络","zh-TW":"啟用公開網路","ja-JP":"パブリックネットワークを有効化","es":"habilitar-la-red-pública","pt-BR":"ative-a-rede-pública","ko":"공용-네트워킹-활성화","de":"öffentliches-netzwerk-aktivieren","fr":"activer-le-réseau-public","hi":"सार्वजनिक-नेटवर्किंग-सक्षम-करें","ar":"تمكين-الاتصال-بالشبكة-العامة","it":"abilita-la-rete-pubblica","vi":"bật-mạng-công-khai","nl":"openbare-netwerktoegang-inschakelen","fa":"فعال‌سازی-شبکهٔ-عمومی","tr":"genel-ağ-erişimini-etkinleştirin","uk":"увімкніть-публічну-мережу","id":"aktifkan-jaringan-publik","pl":"włącz-sieć-publiczną","th":"เปิดใช้งานเครือข่ายสาธารณะ","ru":"включите-публичную-сеть"},"connect":{"zh-CN":"连接","zh-TW":"連線","ja-JP":"接続","es":"conectarse","pt-BR":"conecte-se","ko":"연결","de":"verbinden","fr":"se-connecter","hi":"कनेक्ट-करें","ar":"الاتصال","it":"connettiti","vi":"kết-nối","nl":"verbinding-maken","fa":"اتصال","tr":"bağlanın","uk":"підключіться","id":"hubungkan","pl":"połącz-się","th":"เชื่อมต่อ","ru":"подключитесь"}}},{"routes":["install/northflank","northflank","platforms/northflank"],"headings":{"how-to-get-started":{"zh-CN":"如何开始","zh-TW":"如何開始","ja-JP":"はじめに","es":"cómo-empezar","pt-BR":"como-começar","ko":"시작하는-방법","de":"erste-schritte","fr":"bien-démarrer","hi":"शुरुआत-कैसे-करें","ar":"كيفية-البدء","it":"come-iniziare","vi":"cách-bắt-đầu","nl":"aan-de-slag","fa":"نحوه-شروع","tr":"başlarken","uk":"як-розпочати-роботу","id":"cara-memulai","pl":"jak-rozpocząć","th":"วิธีเริ่มต้นใช้งาน","ru":"начало-работы"},"what-you-get":{"zh-CN":"你将获得","zh-TW":"你會獲得","ja-JP":"利用できるもの","es":"qué-se-obtiene","pt-BR":"o-que-você-recebe","ko":"제공되는-항목","de":"enthaltener-funktionsumfang","fr":"ce-que-vous-obtenez","hi":"आपको-क्या-मिलता-है","ar":"ما-الذي-ستحصل-عليه","it":"cosa-ottieni","vi":"những-gì-bạn-nhận-được","nl":"wat-je-krijgt","fa":"آنچه-دریافت-می‌کنید","tr":"neler-elde-edersiniz?","uk":"що-ви-отримуєте","id":"yang-anda-dapatkan","pl":"co-otrzymujesz","th":"สิ่งที่คุณจะได้รับ","ru":"что-вы-получите"},"connect-a-channel":{"zh-CN":"连接渠道","zh-TW":"連接頻道","ja-JP":"チャンネルを接続する","es":"conectar-un-canal","pt-BR":"conectar-um-canal","ko":"채널-연결","de":"einen-kanal-verbinden","fr":"connecter-un-canal","hi":"चैनल-कनेक्ट-करें","ar":"توصيل-قناة","it":"connettere-un-canale","vi":"kết-nối-một-kênh","nl":"een-kanaal-verbinden","fa":"اتصال-یک-کانال","tr":"kanal-bağlama","uk":"підключення-каналу","id":"hubungkan-kanal","pl":"podłącz-kanał","th":"เชื่อมต่อช่องทาง","ru":"подключение-канала"},"next-steps":{"zh-CN":"后续步骤","zh-TW":"後續步驟","ja-JP":"次のステップ","es":"pasos-siguientes","pt-BR":"próximas-etapas","ko":"다음-단계","de":"nächste-schritte","fr":"étapes-suivantes","hi":"अगले-चरण","ar":"الخطوات-التالية","it":"passaggi-successivi","vi":"các-bước-tiếp-theo","nl":"volgende-stappen","fa":"گام‌های-بعدی","tr":"sonraki-adımlar","uk":"подальші-кроки","id":"langkah-berikutnya","pl":"następne-kroki","th":"ขั้นตอนถัดไป","ru":"дальнейшие-действия"}},"components":{}},{"routes":["install/upstash"],"headings":{"prerequisites":{"zh-CN":"前提条件","zh-TW":"先決條件","ja-JP":"前提条件","es":"requisitos-previos","pt-BR":"pré-requisitos","ko":"사전-요구-사항","de":"voraussetzungen","fr":"prérequis","hi":"पूर्वापेक्षाएँ","ar":"المتطلبات-الأساسية","it":"prerequisiti","vi":"điều-kiện-tiên-quyết","nl":"vereisten","fa":"پیش‌نیازها","tr":"ön-koşullar","uk":"передумови","id":"prasyarat","pl":"wymagania-wstępne","th":"ข้อกำหนดเบื้องต้น","ru":"предварительные-требования"},"create-a-box":{"zh-CN":"创建-box","zh-TW":"建立-box","ja-JP":"box-を作成する","es":"crear-un-box","pt-BR":"criar-um-box","ko":"box-생성","de":"eine-box-erstellen","fr":"créer-une-box","hi":"box-बनाएँ","ar":"إنشاء-box","it":"creare-una-box","vi":"tạo-box","nl":"een-box-maken","fa":"ایجاد-یک-box","tr":"box-oluşturma","uk":"створення-box","id":"membuat-box","pl":"tworzenie-box","th":"สร้าง-box","ru":"создание-box"},"connect-with-an-ssh-tunnel":{"zh-CN":"使用-ssh-隧道连接","zh-TW":"使用-ssh-通道連線","ja-JP":"ssh-トンネルで接続する","es":"conectarse-mediante-un-túnel-ssh","pt-BR":"conectar-com-um-túnel-ssh","ko":"ssh-터널로-연결","de":"über-einen-ssh-tunnel-verbinden","fr":"se-connecter-avec-un-tunnel-ssh","hi":"ssh-टनल-से-कनेक्ट-करें","ar":"الاتصال-باستخدام-نفق-ssh","it":"connettersi-con-un-tunnel-ssh","vi":"kết-nối-bằng-đường-hầm-ssh","nl":"verbinding-maken-met-een-ssh-tunnel","fa":"اتصال-با-تونل-ssh","tr":"ssh-tüneliyle-bağlanma","uk":"підключення-через-тунель-ssh","id":"menghubungkan-dengan-terowongan-ssh","pl":"łączenie-przez-tunel-ssh","th":"เชื่อมต่อด้วยทันเนล-ssh","ru":"подключение-через-ssh-туннель"},"install-openclaw":{"zh-CN":"安装-openclaw","zh-TW":"安裝-openclaw","ja-JP":"openclaw-をインストールする","es":"instalar-openclaw","pt-BR":"instalar-o-openclaw","ko":"openclaw-설치","de":"openclaw-installieren","fr":"installer-openclaw","hi":"openclaw-इंस्टॉल-करें","ar":"تثبيت-openclaw","it":"installare-openclaw","vi":"cài-đặt-openclaw","nl":"openclaw-installeren","fa":"نصب-openclaw","tr":"openclaw'ı-yükleme","uk":"встановлення-openclaw","id":"menginstal-openclaw","pl":"instalowanie-openclaw","th":"ติดตั้ง-openclaw","ru":"установка-openclaw"},"run-onboarding":{"zh-CN":"运行新手引导","zh-TW":"執行上線設定","ja-JP":"オンボーディングを実行する","es":"ejecutar-la-incorporación","pt-BR":"executar-a-integração-inicial","ko":"온보딩-실행","de":"onboarding-ausführen","fr":"exécuter-la-configuration-initiale","hi":"ऑनबोर्डिंग-चलाएँ","ar":"تشغيل-الإعداد-الأولي","it":"eseguire-la-configurazione-iniziale","vi":"chạy-quy-trình-thiết-lập-ban-đầu","nl":"onboarding-uitvoeren","fa":"اجرای-راه‌اندازی-اولیه","tr":"i̇lk-katılımı-çalıştırma","uk":"запуск-початкового-налаштування","id":"menjalankan-orientasi","pl":"uruchamianie-konfiguracji-początkowej","th":"เรียกใช้การเริ่มต้นใช้งาน","ru":"первоначальная-настройка"},"start-the-gateway":{"zh-CN":"启动-gateway-网关","zh-TW":"啟動閘道","ja-JP":"gateway-を起動する","es":"iniciar-el-gateway","pt-BR":"iniciar-o-gateway","ko":"gateway-시작","de":"gateway-starten","fr":"démarrer-le-gateway","hi":"gateway-शुरू-करें","ar":"بدء-gateway","it":"avviare-il-gateway","vi":"khởi-động-gateway","nl":"de-gateway-starten","fa":"راه‌اندازی-gateway","tr":"gateway'i-başlatma","uk":"запуск-gateway","id":"memulai-gateway","pl":"uruchamianie-gateway","th":"เริ่ม-gateway","ru":"запуск-gateway"},"auto-restart":{"zh-CN":"自动重启","zh-TW":"自動重新啟動","ja-JP":"自動再起動","es":"reinicio-automático","pt-BR":"reinicialização-automática","ko":"자동-재시작","de":"automatischer-neustart","fr":"redémarrage-automatique","hi":"स्वचालित-पुनः-आरंभ","ar":"إعادة-التشغيل-التلقائي","it":"riavvio-automatico","vi":"tự-động-khởi-động-lại","nl":"automatisch-opnieuw-starten","fa":"راه‌اندازی-مجدد-خودکار","tr":"otomatik-yeniden-başlatma","uk":"автоматичний-перезапуск","id":"mulai-ulang-otomatis","pl":"automatyczne-ponowne-uruchamianie","th":"เริ่มใหม่โดยอัตโนมัติ","ru":"автоматический-перезапуск"},"troubleshooting":{"zh-CN":"故障排查","zh-TW":"疑難排解","ja-JP":"トラブルシューティング","es":"solución-de-problemas","pt-BR":"solução-de-problemas","ko":"문제-해결","de":"fehlerbehebung","fr":"résolution-des-problèmes","hi":"समस्या-निवारण","ar":"استكشاف-الأخطاء-وإصلاحها","it":"risoluzione-dei-problemi","vi":"khắc-phục-sự-cố","nl":"problemen-oplossen","fa":"عیب‌یابی","tr":"sorun-giderme","uk":"усунення-несправностей","id":"pemecahan-masalah","pl":"rozwiązywanie-problemów","th":"การแก้ไขปัญหา","ru":"устранение-неполадок"},"related":{"zh-CN":"相关内容","zh-TW":"相關內容","ja-JP":"関連項目","es":"contenido-relacionado","pt-BR":"relacionados","ko":"관련-문서","de":"verwandte-themen","fr":"voir-aussi","hi":"संबंधित","ar":"ذو-صلة","it":"contenuti-correlati","vi":"liên-quan","nl":"gerelateerd","fa":"مطالب-مرتبط","tr":"i̇lgili","uk":"пов’язані-матеріали","id":"terkait","pl":"powiązane","th":"เนื้อหาที่เกี่ยวข้อง","ru":"связанные-материалы"}},"components":{}},{"routes":["install/hostinger"],"headings":{"prerequisites":{"zh-CN":"前提条件","zh-TW":"事前準備","ja-JP":"前提条件","es":"requisitos-previos","pt-BR":"pré-requisitos","ko":"사전-요구-사항","de":"voraussetzungen","fr":"prérequis","hi":"पूर्वापेक्षाएँ","ar":"المتطلبات-الأساسية","it":"prerequisiti","vi":"điều-kiện-tiên-quyết","nl":"vereisten","fa":"پیش‌نیازها","tr":"ön-koşullar","uk":"передумови","id":"prasyarat","pl":"wymagania-wstępne","th":"ข้อกำหนดเบื้องต้น","ru":"предварительные-требования"},"option-a%3A-1-click-openclaw":{"zh-CN":"选项-a：1-click-openclaw","zh-TW":"選項-a：1-click-openclaw","ja-JP":"オプション-a：1-click-openclaw","es":"opción-a:-openclaw-con-1-click","pt-BR":"opção-a:-openclaw-com-1-click","ko":"옵션-a:-1-click-openclaw","de":"option-a:-openclaw-mit-1-click","fr":"option-a-:-openclaw-en-1-clic","hi":"विकल्प-a:-1-click-openclaw","ar":"الخيار-أ:-openclaw-بنقرة-واحدة","it":"opzione-a:-openclaw-1-click","vi":"lựa-chọn-a:-openclaw-bằng-1-click","nl":"optie-a:-openclaw-met-1-click","fa":"گزینه-a:-openclaw-با-1-click","tr":"seçenek-a:-1-click-openclaw","uk":"варіант-a:-openclaw-в-1-click","id":"opsi-a:-openclaw-1-click","pl":"opcja-a:-openclaw-1-click","th":"ตัวเลือก-a:-openclaw-แบบ-1-click","ru":"вариант-a:-openclaw-в-один-клик"},"option-b%3A-openclaw-on-vps":{"zh-CN":"选项-b：在-vps-上运行-openclaw","zh-TW":"選項-b：vps-上的-openclaw","ja-JP":"オプション-b：vps-上の-openclaw","es":"opción-b:-openclaw-en-un-vps","pt-BR":"opção-b:-openclaw-em-vps","ko":"옵션-b:-vps의-openclaw","de":"option-b:-openclaw-auf-einem-vps","fr":"option-b-:-openclaw-sur-vps","hi":"विकल्प-b:-vps-पर-openclaw","ar":"الخيار-ب:-openclaw-على-vps","it":"opzione-b:-openclaw-su-vps","vi":"lựa-chọn-b:-openclaw-trên-vps","nl":"optie-b:-openclaw-op-een-vps","fa":"گزینه-b:-openclaw-روی-vps","tr":"seçenek-b:-vps-üzerinde-openclaw","uk":"варіант-b:-openclaw-на-vps","id":"opsi-b:-openclaw-di-vps","pl":"opcja-b:-openclaw-na-vps","th":"ตัวเลือก-b:-openclaw-บน-vps","ru":"вариант-b:-openclaw-на-vps"},"verify-your-setup":{"zh-CN":"验证设置","zh-TW":"驗證設定","ja-JP":"セットアップを確認する","es":"verificar-la-configuración","pt-BR":"verifique-sua-configuração","ko":"설정-확인","de":"einrichtung-überprüfen","fr":"vérifier-votre-configuration","hi":"अपना-सेटअप-सत्यापित-करें","ar":"التحقق-من-الإعداد","it":"verifica-la-configurazione","vi":"xác-minh-thiết-lập","nl":"je-configuratie-verifiëren","fa":"تأیید-راه‌اندازی","tr":"kurulumunuzu-doğrulayın","uk":"перевірка-налаштування","id":"verifikasi-penyiapan-anda","pl":"weryfikacja-konfiguracji","th":"ตรวจสอบการตั้งค่า","ru":"проверка-настройки"},"troubleshooting":{"zh-CN":"故障排查","zh-TW":"疑難排解","ja-JP":"トラブルシューティング","es":"solución-de-problemas","pt-BR":"solução-de-problemas","ko":"문제-해결","de":"fehlerbehebung","fr":"résolution-des-problèmes","hi":"समस्या-निवारण","ar":"استكشاف-الأخطاء-وإصلاحها","it":"risoluzione-dei-problemi","vi":"khắc-phục-sự-cố","nl":"problemen-oplossen","fa":"عیب‌یابی","tr":"sorun-giderme","uk":"усунення-несправностей","id":"pemecahan-masalah","pl":"rozwiązywanie-problemów","th":"การแก้ไขปัญหา","ru":"устранение-неполадок"},"next-steps":{"zh-CN":"后续步骤","zh-TW":"後續步驟","ja-JP":"次のステップ","es":"próximos-pasos","pt-BR":"próximas-etapas","ko":"다음-단계","de":"nächste-schritte","fr":"étapes-suivantes","hi":"अगले-चरण","ar":"الخطوات-التالية","it":"passaggi-successivi","vi":"các-bước-tiếp-theo","nl":"volgende-stappen","fa":"گام‌های-بعدی","tr":"sonraki-adımlar","uk":"наступні-кроки","id":"langkah-berikutnya","pl":"następne-kroki","th":"ขั้นตอนถัดไป","ru":"дальнейшие-действия"},"related":{"zh-CN":"相关内容","zh-TW":"相關內容","ja-JP":"関連項目","es":"contenido-relacionado","pt-BR":"conteúdo-relacionado","ko":"관련-문서","de":"verwandte-themen","fr":"pages-connexes","hi":"संबंधित","ar":"ذو-صلة","it":"contenuti-correlati","vi":"nội-dung-liên-quan","nl":"gerelateerd","fa":"مرتبط","tr":"i̇lgili-içerikler","uk":"пов’язані-матеріали","id":"terkait","pl":"powiązane-materiały","th":"เนื้อหาที่เกี่ยวข้อง","ru":"связанные-материалы"}},"components":{"purchase-and-launch":{"zh-CN":"购买并启动","zh-TW":"購買並啟動","ja-JP":"購入して起動","es":"comprar-e-iniciar","pt-BR":"contrate-e-inicie","ko":"구매-및-시작","de":"kaufen-und-starten","fr":"acheter-et-lancer","hi":"खरीदें-और-लॉन्च-करें","ar":"الشراء-والتشغيل","it":"acquista-e-avvia","vi":"mua-và-khởi-chạy","nl":"aanschaffen-en-starten","fa":"خرید-و-راه‌اندازی","tr":"satın-alın-ve-başlatın","uk":"придбання-та-запуск","id":"beli-dan-luncurkan","pl":"zakup-i-uruchomienie","th":"ซื้อและเริ่มใช้งาน","ru":"покупка-и-запуск"},"select-a-messaging-channel":{"zh-CN":"选择消息渠道","zh-TW":"選擇訊息頻道","ja-JP":"メッセージングチャネルを選択","es":"seleccionar-un-canal-de-mensajería","pt-BR":"selecione-um-canal-de-mensagens","ko":"메시징-채널-선택","de":"messaging-kanal-auswählen","fr":"sélectionner-un-canal-de-messagerie","hi":"मैसेजिंग-चैनल-चुनें","ar":"اختيار-قناة-مراسلة","it":"seleziona-un-canale-di-messaggistica","vi":"chọn-kênh-nhắn-tin","nl":"een-berichtenkanaal-selecteren","fa":"انتخاب-کانال-پیام‌رسانی","tr":"bir-mesajlaşma-kanalı-seçin","uk":"вибір-каналу-обміну-повідомленнями","id":"pilih-saluran-perpesanan","pl":"wybór-kanału-komunikacji","th":"เลือกช่องทางรับส่งข้อความ","ru":"выбор-канала-обмена-сообщениями"},"complete-installation":{"zh-CN":"完成安装","zh-TW":"完成安裝","ja-JP":"インストールを完了","es":"completar-la-instalación","pt-BR":"conclua-a-instalação","ko":"설치-완료","de":"installation-abschließen","fr":"terminer-l’installation","hi":"इंस्टॉलेशन-पूरा-करें","ar":"إكمال-التثبيت","it":"completa-l-installazione","vi":"hoàn-tất-cài-đặt","nl":"de-installatie-voltooien","fa":"تکمیل-نصب","tr":"kurulumu-tamamlayın","uk":"завершення-встановлення","id":"selesaikan-instalasi","pl":"dokończenie-instalacji","th":"ติดตั้งให้เสร็จสมบูรณ์","ru":"завершение-установки"},"purchase-a-vps":{"zh-CN":"购买-vps","zh-TW":"購買-vps","ja-JP":"vps-を購入","es":"comprar-un-vps","pt-BR":"contrate-um-vps","ko":"vps-구매","de":"vps-kaufen","fr":"acheter-un-vps","hi":"vps-खरीदें","ar":"شراء-vps","it":"acquista-una-vps","vi":"mua-vps","nl":"een-vps-aanschaffen","fa":"خرید-vps","tr":"bir-vps-satın-alın","uk":"придбання-vps","id":"beli-vps","pl":"zakup-vps","th":"ซื้อ-vps","ru":"покупка-vps"},"configure-openclaw":{"zh-CN":"配置-openclaw","zh-TW":"設定-openclaw","ja-JP":"openclaw-を設定","es":"configurar-openclaw","pt-BR":"configure-o-openclaw","ko":"openclaw-구성","de":"openclaw-konfigurieren","fr":"configurer-openclaw","hi":"openclaw-कॉन्फ़िगर-करें","ar":"تهيئة-openclaw","it":"configura-openclaw","vi":"cấu-hình-openclaw","nl":"openclaw-configureren","fa":"پیکربندی-openclaw","tr":"openclaw-ı-yapılandırın","uk":"налаштування-openclaw","id":"konfigurasikan-openclaw","pl":"konfiguracja-openclaw","th":"กำหนดค่า-openclaw","ru":"настройка-openclaw"},"start-openclaw":{"zh-CN":"启动-openclaw","zh-TW":"啟動-openclaw","ja-JP":"openclaw-を起動","es":"iniciar-openclaw","pt-BR":"inicie-o-openclaw","ko":"openclaw-시작","de":"openclaw-starten","fr":"démarrer-openclaw","hi":"openclaw-शुरू-करें","ar":"تشغيل-openclaw","it":"avvia-openclaw","vi":"khởi-động-openclaw","nl":"openclaw-starten","fa":"راه‌اندازی-openclaw","tr":"openclaw-ı-başlatın","uk":"запуск-openclaw","id":"mulai-openclaw","pl":"uruchomienie-openclaw","th":"เริ่ม-openclaw","ru":"запуск-openclaw"}}},{"routes":["install/exe-dev","platforms/exe-dev"],"headings":{"what-you-need":{"zh-CN":"所需条件","zh-TW":"需要準備","ja-JP":"必要なもの","es":"qué-se-necesita","pt-BR":"o-que-você-precisa","ko":"필요한-항목","de":"voraussetzungen","fr":"prérequis","hi":"आपको-क्या-चाहिए","ar":"ما-تحتاج-إليه","it":"cosa-serve","vi":"những-gì-bạn-cần","nl":"wat-je-nodig-hebt","fa":"آنچه-نیاز-دارید","tr":"gereksinimler","uk":"що-вам-потрібно","id":"yang-anda-perlukan","pl":"czego-potrzebujesz","th":"สิ่งที่ต้องมี","ru":"что-потребуется"},"beginner-quick-path":{"zh-CN":"新手快速路径","zh-TW":"初學者快速流程","ja-JP":"初心者向けクイック手順","es":"ruta-rápida-para-principiantes","pt-BR":"caminho-rápido-para-iniciantes","ko":"초보자를-위한-빠른-경로","de":"schnelleinstieg-für-einsteiger","fr":"parcours-rapide-pour-débutants","hi":"शुरुआती-उपयोगकर्ताओं-के-लिए-त्वरित-तरीका","ar":"المسار-السريع-للمبتدئين","it":"procedura-rapida-per-principianti","vi":"cách-nhanh-cho-người-mới-bắt-đầu","nl":"snel-aan-de-slag-voor-beginners","fa":"مسیر-سریع-برای-مبتدیان","tr":"yeni-başlayanlar-için-hızlı-yol","uk":"швидкий-спосіб-для-початківців","id":"jalur-cepat-untuk-pemula","pl":"szybka-ścieżka-dla-początkujących","th":"วิธีด่วนสำหรับผู้เริ่มต้น","ru":"быстрый-способ-для-начинающих"},"automated-install-with-shelley":{"zh-CN":"使用-shelley-自动安装","zh-TW":"使用-shelley-自動安裝","ja-JP":"shelley-による自動インストール","es":"instalación-automatizada-con-shelley","pt-BR":"instalação-automatizada-com-shelley","ko":"shelley를-사용한-자동-설치","de":"automatisierte-installation-mit-shelley","fr":"installation-automatisée-avec-shelley","hi":"shelley-से-स्वचालित-इंस्टॉलेशन","ar":"التثبيت-الآلي-باستخدام-shelley","it":"installazione-automatizzata-con-shelley","vi":"cài-đặt-tự-động-bằng-shelley","nl":"geautomatiseerde-installatie-met-shelley","fa":"نصب-خودکار-با-shelley","tr":"shelley-ile-otomatik-kurulum","uk":"автоматизоване-встановлення-за-допомогою-shelley","id":"instalasi-otomatis-dengan-shelley","pl":"automatyczna-instalacja-za-pomocą-shelley","th":"การติดตั้งอัตโนมัติด้วย-shelley","ru":"автоматическая-установка-с-помощью-shelley"},"manual-installation":{"zh-CN":"手动安装","zh-TW":"手動安裝","ja-JP":"手動インストール","es":"instalación-manual","pt-BR":"instalação-manual","ko":"수동-설치","de":"manuelle-installation","fr":"installation-manuelle","hi":"मैन्युअल-इंस्टॉलेशन","ar":"التثبيت-اليدوي","it":"installazione-manuale","vi":"cài-đặt-thủ-công","nl":"handmatige-installatie","fa":"نصب-دستی","tr":"manuel-kurulum","uk":"ручне-встановлення","id":"instalasi-manual","pl":"instalacja-ręczna","th":"การติดตั้งด้วยตนเอง","ru":"ручная-установка"},"remote-channel-setup":{"zh-CN":"远程渠道设置","zh-TW":"遠端頻道設定","ja-JP":"リモートチャンネルのセットアップ","es":"configuración-remota-de-canales","pt-BR":"configuração-remota-de-canais","ko":"원격-채널-설정","de":"remote-kanaleinrichtung","fr":"configuration-des-canaux-à-distance","hi":"रिमोट-चैनल-सेटअप","ar":"إعداد-القنوات-عن-بُعد","it":"configurazione-remota-dei-canali","vi":"thiết-lập-kênh-từ-xa","nl":"kanalen-op-afstand-configureren","fa":"راه‌اندازی-کانال-راه-دور","tr":"uzak-kanal-kurulumu","uk":"віддалене-налаштування-каналів","id":"penyiapan-saluran-jarak-jauh","pl":"zdalna-konfiguracja-kanałów","th":"การตั้งค่าช่องทางระยะไกล","ru":"удаленная-настройка-каналов"},"remote-access":{"zh-CN":"远程访问","zh-TW":"遠端存取","ja-JP":"リモートアクセス","es":"acceso-remoto","pt-BR":"acesso-remoto","ko":"원격-접근","de":"remote-zugriff","fr":"accès-distant","hi":"रिमोट-पहुँच","ar":"الوصول-عن-بُعد","it":"accesso-remoto","vi":"truy-cập-từ-xa","nl":"externe-toegang","fa":"دسترسی-راه-دور","tr":"uzaktan-erişim","uk":"віддалений-доступ","id":"akses-jarak-jauh","pl":"dostęp-zdalny","th":"การเข้าถึงระยะไกล","ru":"удаленный-доступ"},"updating":{"zh-CN":"更新","zh-TW":"更新","ja-JP":"更新","es":"actualización","pt-BR":"atualização","ko":"업데이트","de":"aktualisierung","fr":"mise-à-jour","hi":"अपडेट-करना","ar":"التحديث","it":"aggiornamento","vi":"cập-nhật","nl":"bijwerken","fa":"به‌روزرسانی","tr":"güncelleme","uk":"оновлення","id":"memperbarui","pl":"aktualizowanie","th":"การอัปเดต","ru":"обновление"},"related":{"zh-CN":"相关内容","zh-TW":"相關內容","ja-JP":"関連項目","es":"contenido-relacionado","pt-BR":"relacionados","ko":"관련-문서","de":"verwandte-themen","fr":"pages-connexes","hi":"संबंधित","ar":"مواضيع-ذات-صلة","it":"contenuti-correlati","vi":"liên-quan","nl":"gerelateerd","fa":"مرتبط","tr":"i̇lgili","uk":"пов’язані-матеріали","id":"terkait","pl":"powiązane-materiały","th":"ที่เกี่ยวข้อง","ru":"связанные-материалы"}},"components":{"create-the-vm":{"zh-CN":"创建-vm","zh-TW":"建立-vm","ja-JP":"vm-を作成する","es":"crear-la-vm","pt-BR":"criar-a-vm","ko":"vm-생성","de":"vm-erstellen","hi":"vm-बनाएँ","ar":"إنشاء-الجهاز-الافتراضي","it":"crea-la-vm","vi":"tạo-máy-ảo","nl":"de-vm-maken","fa":"ایجاد-ماشین-مجازی","tr":"sanal-makineyi-oluşturun","uk":"створіть-віртуальну-машину","id":"buat-vm","pl":"utwórz-maszynę-wirtualną","th":"สร้าง-vm","ru":"создание-виртуальной-машины"},"install-prerequisites-on-the-vm":{"zh-CN":"安装必备项（在-vm-上）","zh-TW":"安裝必要元件（在-vm-上）","ja-JP":"前提パッケージをインストールする（vm-上）","es":"instalar-los-requisitos-previos-en-la-vm","pt-BR":"instalar-os-pré-requisitos-na-vm","ko":"필수-구성-요소-설치-vm에서","de":"voraussetzungen-installieren-auf-der-vm","hi":"पूर्वापेक्षाएँ-इंस्टॉल-करें-vm-पर","ar":"تثبيت-المتطلبات-الأساسية-على-الجهاز-الافتراضي","it":"installa-i-prerequisiti-sulla-vm","vi":"cài-đặt-các-thành-phần-tiên-quyết-trên-máy-ảo","nl":"vereisten-installeren-op-de-vm","fa":"نصب-پیش‌نیازها-روی-ماشین-مجازی","tr":"ön-koşulları-yükleyin-sanal-makinede","uk":"установіть-необхідні-компоненти-на-віртуальній-машині","id":"instal-prasyarat-pada-vm","pl":"zainstaluj-wymagane-składniki-na-maszynie-wirtualnej","th":"ติดตั้งสิ่งที่ต้องใช้ก่อน-บน-vm","ru":"установка-необходимых-компонентов-на-виртуальной-машине"},"install-openclaw":{"zh-CN":"安装-openclaw","zh-TW":"安裝-openclaw","ja-JP":"openclaw-をインストールする","es":"instalar-openclaw","pt-BR":"instalar-o-openclaw","ko":"openclaw-설치","de":"openclaw-installieren","hi":"openclaw-इंस्टॉल-करें","ar":"تثبيت-openclaw","it":"installa-openclaw","vi":"cài-đặt-openclaw","nl":"openclaw-installeren","fa":"نصب-openclaw","tr":"openclaw-ı-yükleyin","uk":"установіть-openclaw","id":"instal-openclaw","pl":"zainstaluj-openclaw","th":"ติดตั้ง-openclaw","ru":"установка-openclaw"},"configure-nginx-to-proxy-to-port-8000":{"zh-CN":"配置-nginx-以代理到端口-8000","zh-TW":"設定-nginx-反向代理至連接埠-8000","ja-JP":"ポート-8000-へのプロキシとして-nginx-を設定する","es":"configurar-nginx-como-proxy-hacia-el-puerto-8000","pt-BR":"configurar-o-nginx-como-proxy-para-a-porta-8000","ko":"포트-8000으로-프록시하도록-nginx-구성","de":"nginx-als-proxy-für-port-8000-konfigurieren","hi":"पोर्ट-8000-को-प्रॉक्सी-करने-के-लिए-nginx-कॉन्फ़िगर-करें","ar":"إعداد-nginx-ليعمل-وكيلاً-إلى-المنفذ-8000","it":"configura-nginx-come-proxy-verso-la-porta-8000","vi":"cấu-hình-nginx-làm-proxy-đến-cổng-8000","nl":"nginx-configureren-als-proxy-naar-poort-8000","fa":"پیکربندی-nginx-برای-پراکسی-به-پورت-8000","tr":"nginx-i-8000-portuna-proxy-uygulayacak-şekilde-yapılandırın","uk":"налаштуйте-nginx-як-проксі-до-порту-8000","id":"konfigurasikan-nginx-sebagai-proksi-ke-port-8000","pl":"skonfiguruj-nginx-jako-serwer-proxy-dla-portu-8000","th":"กำหนดค่า-nginx-ให้ทำหน้าที่พร็อกซีไปยังพอร์ต-8000","ru":"настройка-nginx-для-проксирования-на-порт-8000"},"access-openclaw-and-approve-devices":{"zh-CN":"访问-openclaw-并批准设备","zh-TW":"存取-openclaw-並核准裝置","ja-JP":"openclaw-にアクセスしてデバイスを承認する","es":"acceder-a-openclaw-y-aprobar-dispositivos","pt-BR":"acessar-o-openclaw-e-aprovar-dispositivos","ko":"openclaw에-접근하고-기기-승인","de":"auf-openclaw-zugreifen-und-geräte-genehmigen","hi":"openclaw-तक-पहुँचें-और-डिवाइस-स्वीकृत-करें","ar":"الوصول-إلى-openclaw-والموافقة-على-الأجهزة","it":"accedi-a-openclaw-e-approva-i-dispositivi","vi":"truy-cập-openclaw-và-phê-duyệt-thiết-bị","nl":"openclaw-openen-en-apparaten-goedkeuren","fa":"دسترسی-به-openclaw-و-تأیید-دستگاه‌ها","tr":"openclaw-a-erişin-ve-cihazları-onaylayın","uk":"отримайте-доступ-до-openclaw-і-схваліть-пристрої","id":"akses-openclaw-dan-setujui-perangkat","pl":"uzyskaj-dostęp-do-openclaw-i-zatwierdź-urządzenia","th":"เข้าถึง-openclaw-และอนุมัติอุปกรณ์","ru":"доступ-к-openclaw-и-подтверждение-устройств"}}}]};

/** @public Consumed by openclaw/docs mdx-ish.mjs through the docs-sync support contract. */
export const markerPrefix = "OPENCLAW_DOCS_MARKER";
/** @public Consumed by openclaw/docs mdx-ish.mjs through the docs-sync support contract. */
export const inlineMarkerPrefix = "OPENCLAW_DOCS_INLINE";
const knownBlocks = new Map([
  ["AccordionGroup", ["accordion-group", ""]],
  ["Tabs", ["tabs", ""]],
  ["CodeGroup", ["code-group", ""]],
  ["TileGroup", ["tile-group", ""]],
  ["CTAGroup", ["cta-grid", ""]],
  ["StatGrid", ["stat-grid", ""]],
]);
const callouts = new Map([
  ["Note", "Note"],
  ["Warning", "Warning"],
  ["Tip", "Tip"],
  ["Info", "Info"],
  ["Check", "Check"],
  ["Say", "Say"],
  ["Banner", "Banner"],
  ["Update", "Update"],
]);

const components = new Map([
  ["Card", ["cardOpen", "cardClose", "cardSelf"]],
  ["CTA", ["ctaOpen", "ctaClose"]],
  ["CTACard", ["ctaCardOpen", "ctaCardClose", "ctaCardSelf"]],
  ["Lead", ["leadOpen", "leadClose"]],
  ["PullQuote", ["pullQuoteOpen", "pullQuoteClose"]],
  ["Stat", ["statOpen", "statClose", "statSelf"]],
  ["Steps", ["stepsOpen", "stepsClose"]],
  ["Step", ["stepOpen", "stepClose"]],
  ["Tab", ["tabOpen", "tabClose"]],
  ["Accordion", ["accordionOpen", "accordionClose"]],
  ["Expandable", ["accordionOpen", "accordionClose"]],
  ["Frame", ["frameOpen", "frameClose"]],
  ["Panel", ["panelOpen", "panelClose"]],
  ["Prompt", ["promptOpen", "promptClose"]],
  ["ParamField", ["paramOpen", "paramClose"]],
  ["Param", ["paramOpen", "paramClose"]],
  ["Field", ["paramOpen", "paramClose"]],
  ["Property", ["paramOpen", "paramClose"]],
  ["ResponseField", ["paramOpen", "paramClose"]],
  ["Tile", ["tileOpen", "tileClose", "tileSelf"]],
  ["Badge", ["badgeOpen", "badgeClose", "badgeSelf"]],
  ["Tooltip", ["tooltipOpen", "tooltipClose"]],
]);
const inlineComponents = new Set(["Badge", "Tooltip"]);
const gridComponents = new Set(["CardGroup", "Columns"]);
const componentAttrsPattern = String.raw`(?:"[^"]*"|'[^']*'|[^'">])*`;
const componentTag = new RegExp(
  String.raw`<(\/)?([A-Z][A-Za-z0-9_.-]*)\b(${componentAttrsPattern})>`,
  "g",
);

class DocsSource {
  constructor(text, firstLine) {
    this.text = text;
    if (firstLine === undefined) {
      this.origins = [];
      return;
    }
    let line = firstLine;
    this.origins = Array.from({ length: text.length }, (_, index) => {
      const origin = line;
      if (text[index] === "\n") {
        line++;
      }
      return origin;
    });
  }

  replace(pattern, replacement, mapped = true) {
    if (!this.origins.length) {
      this.text = this.text.replace(pattern, replacement);
      return this;
    }
    const origins = [];
    let end = 0;
    let changed = false;
    this.text = this.text.replace(pattern, (...args) => {
      const offset = args.at(-2);
      const value = typeof replacement === "function" ? replacement(...args) : replacement;
      if (value === args[0]) {
        return value;
      }
      changed = true;
      for (let i = end; i < offset; i++) {
        origins.push(this.origins[i]);
      }
      for (let codeUnits = value.length; codeUnits > 0; codeUnits--) {
        origins.push(mapped ? this.origins[offset] : undefined);
      }
      end = offset + args[0].length;
      return value;
    });
    if (!changed) {
      return this;
    }
    for (let i = end; i < this.origins.length; i++) {
      origins.push(this.origins[i]);
    }
    this.origins = origins;
    return this;
  }

  lines() {
    if (!this.origins.length) {
      return [];
    }
    let offset = 0;
    return this.text.split("\n").map((line) => {
      const origins = new Set(
        this.origins.slice(offset, offset + line.length).filter((origin) => origin !== undefined),
      );
      offset += line.length + 1;
      return origins.size === 1 ? origins.values().next().value : undefined;
    });
  }
}

function preprocess(input, restore) {
  let out = input.replace(/\r\n/g, "\n").replace(/^import\s+.+?;?\s*$/gm, "");
  out = out.replace(
    new RegExp(String.raw`<Mermaid\b${componentAttrsPattern}>([\s\S]*?)<\/Mermaid>`, "g"),
    (_, body) => `\n${marker("mermaidBlock", restore(body))}\n`,
  );
  out = out.replace(
    new RegExp(String.raw`<Chart\b(${componentAttrsPattern})\/>`, "g"),
    (_, attrs) => `\n${marker("chart", JSON.stringify({ attrs: restore(attrs), body: "" }))}\n`,
  );
  out = out.replace(
    new RegExp(String.raw`<Chart\b(${componentAttrsPattern})>([\s\S]*?)<\/Chart>`, "g"),
    (_, attrs, body) =>
      `\n${marker("chart", JSON.stringify({ attrs: restore(attrs), body: restore(body) }))}\n`,
  );
  out = out.replace(/<br\s*\/?>/gi, "\n");
  return out.replace(componentTag, (tag, closing, name, attrs) => {
    let kind;
    let value = closing ? "" : restore(attrs);
    if (gridComponents.has(name) || knownBlocks.has(name)) {
      kind = closing ? "blockClose" : "blockOpen";
      value = gridComponents.has(name) ? cardGridClass(attrs) : knownBlocks.get(name)[0];
    } else if (callouts.has(name)) {
      kind = closing ? "calloutClose" : "calloutOpen";
      value = callouts.get(name);
    } else {
      const definition = components.get(name);
      if (!definition) {
        return escapeHtml(tag);
      }
      kind = closing
        ? definition[1]
        : attrs.endsWith("/") && definition[2]
          ? definition[2]
          : definition[0];
    }
    return inlineComponents.has(name)
      ? inlineMarker(kind, value)
      : `\n\n${marker(kind, value)}\n\n`;
  });
}

function marker(kind, payload = "") {
  return `${markerPrefix}:${kind}:${Buffer.from(payload, "utf8").toString("base64url")}`;
}

function inlineMarker(kind, payload = "") {
  return `${inlineMarkerPrefix}:${kind}:${Buffer.from(payload, "utf8").toString("base64url")}:`;
}

function cardGridClass(rawAttrs) {
  const attrs = parseAttrs(rawAttrs);
  const cols = Math.max(1, Math.min(4, Number.parseInt(attrs.cols ?? "", 10) || 2));
  return `card-grid oc-card-cols-${cols}`;
}

/** @public Consumed by openclaw/docs mdx-ish.mjs through the docs-sync support contract. */
export function parseAttrs(raw) {
  /** @type {Record<string, string>} */
  const attrs = {};
  for (const match of raw.matchAll(
    /([A-Za-z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|\{([^}]*)\}|([^\s>]+)))?/g,
  )) {
    attrs[match[1]] = codeParser.utils.unescapeAll(
      match[2] ?? match[3] ?? match[4]?.replace(/^['"]|['"]$/g, "") ?? match[5] ?? "",
    );
  }
  return attrs;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

const inlineLines = new WeakMap();

/** @public Consumed by openclaw/docs mdx-ish.mjs through the docs-sync support contract. */
export function createDocsMarkdown(options = {}) {
  const md = new MarkdownIt({ html: true, linkify: false, typographer: false, ...options }).use(
    anchor,
  );
  md.inline.State = class extends md.inline.State {
    push(type, tag, nesting) {
      const token = super.push(type, tag, nesting);
      if (this.env.trackSourceLines && ["link_open", "image", "html_inline"].includes(type)) {
        inlineLines.set(token, this.src.slice(0, this.pos).split("\n").length - 1);
      }
      return token;
    }
  };
  return md;
}

const codeParser = new MarkdownIt({ html: false });

function prepareDocument(input, { sourceFile, root, seen = new Set() }, firstLine) {
  const saved = [];
  let prefix = "OPENCLAWVERBATIM";
  while (input.includes(prefix)) {
    prefix += "X";
  }
  const placeholder = new RegExp(`${prefix}(\\d+)END`, "g");
  const restore = (text) => text.replace(placeholder, (_, index) => saved[Number(index)]);
  const hold = (value) => {
    const key = `${prefix}${saved.length}END`;
    saved.push(restore(value));
    return key;
  };
  const jsxComments = new Map();
  const literalContinuationLines = new Set();
  const literals =
    /(`+)(?:(?!\n(?:[ \t]*\r?\n|[ \t]*<(?:pre|script|style|textarea)\b))[^])*?\1|<!--[^]*?-->|\{\/\*[^]*?\*\/\}|<(pre|code|script|style|textarea)\b[^>]*>[^]*?<\/\2\s*>/g;
  let literalEnd = 0;
  let nextLiteral;
  let inlineCode = false;
  let jsxComment = false;
  let literalLine = 0;
  let depth = 0;
  let fenceEndLine = 0;
  let fenceIndent = 0;
  const projectionLines = [];
  const recordLine = (line, projection = line) => {
    projectionLines.push(projection);
    return line;
  };
  let text = new DocsSource(input, firstLine).replace(
    /(?<=^|\n)[^\n]*/g,
    (line, offset, source) => {
      const lineIndex = projectionLines.length;
      const insideLiteral = offset < literalEnd;
      const indent = lineIndex < fenceEndLine ? fenceIndent : depth * 2;
      let normalized =
        indent && (!insideLiteral || inlineCode)
          ? line.replace(new RegExp(`^ {1,${indent}}`), "")
          : line;
      if (insideLiteral && !inlineCode) {
        literalContinuationLines.add(lineIndex);
      }
      if (lineIndex < fenceEndLine) {
        return recordLine(normalized);
      }
      if (!insideLiteral && /`{3,}|~{3,}/.test(normalized)) {
        const suffix = source.slice(offset + line.length);
        const openingIndent = line.length - normalized.length;
        const projection = [
          ...projectionLines,
          normalized +
            (openingIndent
              ? suffix.replace(new RegExp(`^ {1,${openingIndent}}`, "gm"), "")
              : suffix),
        ].join("\n");
        const token = codeParser
          .parse(projection, {})
          .find((entry) => entry.type === "fence" && entry.map[0] === lineIndex);
        if (token) {
          fenceEndLine = token.map[1];
          fenceIndent = openingIndent;
          return recordLine(normalized);
        }
      }
      let cursor = offset + line.length - normalized.length;
      const end = offset + line.length;
      const pieces = [];
      const projectedPieces = [];
      while (cursor < end) {
        if (cursor < literalEnd) {
          const value = source.slice(cursor, Math.min(literalEnd, end));
          if (jsxComment) {
            jsxComments.set(saved.length, { openerLine: literalLine, line: lineIndex });
          }
          const held = inlineCode ? value : hold(value);
          pieces.push(held);
          const structuralPrefix = inlineCode ? "" : value.match(/^[ \t]*(?:>[ \t]*)*/)[0];
          projectedPieces.push(
            (depth
              ? structuralPrefix.replace(new RegExp(`^ {1,${depth * 2}}`), "")
              : structuralPrefix) + (structuralPrefix.length < value.length ? held : ""),
          );
          cursor += value.length;
          continue;
        }
        if (nextLiteral === undefined || (nextLiteral && nextLiteral.index < cursor)) {
          literals.lastIndex = cursor;
          nextLiteral = literals.exec(source);
        }
        const literal = nextLiteral;
        if (!literal || literal.index >= end) {
          pieces.push(source.slice(cursor, end));
          projectedPieces.push(source.slice(cursor, end));
          break;
        }
        pieces.push(source.slice(cursor, literal.index));
        projectedPieces.push(source.slice(cursor, literal.index));
        cursor = literal.index;
        literalEnd = cursor + literal[0].length;
        inlineCode = literal[0].startsWith("`");
        jsxComment = literal[0].startsWith("{/*");
        literalLine = lineIndex;
      }
      normalized = pieces.join("");
      for (const [, closing, name, attrs] of normalized
        .replace(/(`+)[^\n]*?\1/g, "")
        .matchAll(componentTag)) {
        if (
          inlineComponents.has(name) ||
          !(
            components.has(name) ||
            knownBlocks.has(name) ||
            callouts.has(name) ||
            gridComponents.has(name)
          )
        ) {
          continue;
        }
        if (closing) {
          depth = Math.max(0, depth - 1);
        } else if (!attrs.endsWith("/")) {
          depth++;
        }
      }
      return recordLine(normalized, projectedPieces.join(""));
    },
  );
  const codeLines = new Set();
  const quoteRanges = [];
  for (const token of codeParser.parse(projectionLines.join("\n"), {})) {
    if (token.type === "blockquote_open" && !literalContinuationLines.has(token.map[0])) {
      quoteRanges.push(token.map);
    }
    if ((token.type === "fence" || token.type === "code_block") && token.map) {
      for (let i = token.map[0]; i < token.map[1]; i++) {
        codeLines.add(i);
      }
    }
  }
  text = text.replace(placeholder, (key, index) => {
    const comment = jsxComments.get(Number(index));
    if (!comment || codeLines.has(comment.openerLine)) {
      return key;
    }
    const value = saved[Number(index)];
    const quoteDepth = quoteRanges.filter(
      ([start, end]) => start <= comment.openerLine && comment.line < end,
    ).length;
    const quotePrefix = value.match(new RegExp(`^(?:[ \\t]*>){0,${quoteDepth}}`))[0];
    return quotePrefix + value.slice(quotePrefix.length).replace(/[^\n]/g, " ");
  });
  let sourceLine = 0;
  text = text
    .replace(/(?<=^|\n)[^\n]*/g, (line) => (codeLines.has(sourceLine++) ? hold(line) : line))
    .replace(/(`+)([^]*?)\1/g, hold);
  if (sourceFile) {
    text = text.replace(
      new RegExp(String.raw`<Snippet\b(${componentAttrsPattern})\/>`, "g"),
      (_, rawAttrs) => {
        const attrs = parseAttrs(rawAttrs);
        const ref = attrs.file ?? attrs.src;
        if (!ref) {
          return "";
        }
        const target = path.resolve(path.dirname(sourceFile), ref);
        const relative = path.relative(root, target);
        if (
          relative.startsWith("..") ||
          path.isAbsolute(relative) ||
          seen.has(target) ||
          !fs.existsSync(target)
        ) {
          return "";
        }
        const content = parseFrontmatter(fs.readFileSync(target, "utf8")).content;
        return `\n${prepareDocument(content, { sourceFile: target, root, seen: new Set([...seen, target]) }).text.trim()}\n`;
      },
      false,
    );
  }
  text = preprocess(text, restore);
  return text.replace(placeholder, (_, index) => saved[Number(index)], false);
}

const publishedSlugReplacements = [
  ["'", "-"],
  ["إ", "i"],
  ["Ə", "-"],
  ["ə", "-"],
  ["Œ", "-"],
  ["œ", "-"],
  ["ẞ", "SS"],
  ["ու", "vo-"],
  ["ՈՒ", "Vo-"],
  ["Ու", "Vo-"],
  ["𝓀", "h"],
  ["𝕆", "N"],
  ["ⓒ", "(b)"],
  ["ⓓ", "(c)"],
];

function publishedBaseSlug(title, options) {
  let value = slugify(title, {
    ...options,
    lowercase: false,
    decamelize: false,
    customReplacements: publishedSlugReplacements,
  });
  if (options.decamelize) {
    value = value
      .replace(/([A-Z]{2})(\d)/g, "$1-$2")
      .replace(/([a-z\d])([A-Z])/g, "$1-$2")
      .replace(/([A-Z])([A-Z][a-rt-z\d]+)/g, "$1-$2");
  }
  if (options.lowercase !== false) {
    value = value.toLowerCase();
  }
  return value.replace(/([a-zA-Z\d]+)-([ts])(-|$)/g, "$1$2$3");
}
function publishedSlug(title, counter = slugifyWithCounter()) {
  const encoded = anchor.defaults.slugify(title);
  const options = /%[0-9A-F]{2}/.test(encoded)
    ? { decamelize: false, preserveCharacters: ["%", "_"], lowercase: false }
    : { decamelize: false, preserveCharacters: ["_"] };
  const base = publishedBaseSlug(encoded, options);
  return counter(base, options);
}
function cleanPublishedId(id) {
  return decodeURIComponent(id.replace(/%(?![0-9A-Fa-f]{2})/g, "%25"))
    .replace(/[?,;:!'"()[\]{}]/g, "")
    .replace(
      /\p{Emoji_Modifier}|\p{Emoji_Modifier_Base}|\p{Emoji_Presentation}|\p{Extended_Pictographic}|\u200D|\uFE0E|\uFE0F/gu,
      "",
    );
}
function deduplicatePublishedId(id, seen) {
  const count = seen.get(id) ?? 0;
  seen.set(id, count + 1);
  if (!count) {
    return id;
  }
  let suffix = count + 1;
  while (seen.has(`${id}-${suffix}`)) {
    suffix++;
  }
  const result = `${id}-${suffix}`;
  seen.set(result, 1);
  return result;
}

function readHtmlTargets(chunks) {
  const ids = [];
  const links = [];
  let verbatim = 0;
  let chunk;
  let offset = 0;
  const parser = new Parser({
    onopentag(name, attrs) {
      if (attrs.id) {
        ids.push(attrs.id);
      }
      if (["pre", "code", "script", "style", "textarea"].includes(name)) {
        verbatim++;
      }
      if (!verbatim) {
        for (const key of ["href", "src", "data-href"]) {
          if (attrs[key]) {
            const line = chunk.lineAt?.(
              chunk.html.slice(0, parser.startIndex - offset).split("\n").length - 1,
            );
            links.push({ href: attrs[key], line });
          }
        }
      }
    },
    onclosetag(name) {
      if (["pre", "code", "script", "style", "textarea"].includes(name)) {
        verbatim--;
      }
    },
  });
  for (chunk of chunks) {
    parser.write(chunk.html);
    offset += chunk.html.length;
  }
  parser.end();
  return { ids, links };
}

/** @public Consumed by openclaw/docs assets.mjs through the docs-sync support contract. */
export function resolveDocsFragment(hash, ids) {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (ids.has(raw)) {
    return raw;
  }
  try {
    const decoded = decodeURIComponent(raw);
    return ids.has(decoded) ? decoded : undefined;
  } catch {
    return undefined;
  }
}

/** @public Consumed by openclaw/docs mdx-ish.mjs through the docs-sync support contract. */
export function parseDocsDocument(markdown, md = createDocsMarkdown(), options = {}) {
  const env = options.mapLink ? { trackSourceLines: true } : {};
  const parsed = parseFrontmatter(markdown);
  const route = parsed.data["x-i18n"] && options.pageRoute?.match(/^\/([^/]+)\/(.+)$/);
  const history = route && legacySections.pages.find((page) => page.routes.includes(route[2]));
  const targets = history ? new Map() : undefined;
  const firstLine = options.mapLink
    ? markdown.slice(0, markdown.length - parsed.content.length).split("\n").length
    : undefined;
  const source = prepareDocument(parsed.content, options, firstLine);
  const sourceLines = source.lines();
  const tokens = md.parse(source.text, env);
  const reserved = new Set();
  const ids = [];
  const links = [];
  const collisions = [];
  const componentTargets = [];
  const candidates = [];
  const headings = slugifyWithCounter();
  const tabs = slugifyWithCounter();
  const toc = new Map();
  /** @type {Map<string, number>} */
  const componentCounts = new Map();
  const stack = [];
  const reserve = (id, target) => {
    if (id) {
      if (reserved.has(id)) {
        collisions.push({ id, reason: "duplicate authored/canonical ID" });
      }
      reserved.add(id);
      ids.push(id);
      if (target) {
        targets?.set(id, target);
      }
    }
  };
  const scanHtml = (chunks, target) => {
    const found = readHtmlTargets(chunks);
    found.ids.forEach((id) => reserve(id, target));
    links.push(...found.links);
  };
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const lineAt =
      options.mapLink && token.map ? (offset) => sourceLines[token.map[0] + offset] : undefined;
    if (token.type === "heading_open") {
      const id = token.attrGet("id");
      reserve(id, tokens[i + 1]);
      if (
        !["custom", "frame"].includes(parsed.data.mode) &&
        Number(token.tag.slice(1)) <= 4 &&
        !/\{[^}]*\}/.test(tokens[i + 1].content)
      ) {
        let alias = publishedSlug(
          tokens[i + 1].children
            .map((child) =>
              child.type === "softbreak"
                ? "\n"
                : ["text", "code_inline"].includes(child.type)
                  ? child.content
                  : "",
            )
            .join(""),
          headings,
        );
        if (
          !stack.some(({ kind }) =>
            ["accordionOpen", "accordion-group", "Update", "promptOpen"].includes(kind),
          )
        ) {
          alias = deduplicatePublishedId(cleanPublishedId(alias), toc);
        }
        candidates.push({ token, inline: tokens[i + 1], id, alias });
      }
    }
    if (token.type === "html_block") {
      const original = token.content;
      token.content = token.content.replace(
        /(<div class="maturity-category-docs">)([\s\S]*?)(<\/div>)/g,
        (_, open, body, close) => `${open}${normalizeEmbeddedMarkdownLinks(body)}${close}`,
      );
      scanHtml(
        [{ html: token.content, lineAt: token.content === original ? lineAt : undefined }],
        token,
      );
    }
    if (token.type !== "inline") {
      continue;
    }
    const match = token.content.match(new RegExp(`^${markerPrefix}:([^:]+):([A-Za-z0-9_-]*)$`));
    if (
      match &&
      tokens[i - 1]?.type === "paragraph_open" &&
      tokens[i + 1]?.type === "paragraph_close"
    ) {
      const kind = match[1];
      const value = Buffer.from(match[2], "base64url").toString("utf8");
      const attrs = parseAttrs(value);
      /** @type {{ token: typeof token, kind: string, attrs: Record<string, string>, id?: string, alias?: string }} */
      const component = { token, kind, attrs, id: attrs.id, alias: undefined };
      if (kind.endsWith("Close")) {
        stack.pop();
      } else if (kind.endsWith("Open")) {
        stack.push({ kind: kind === "blockOpen" || kind === "calloutOpen" ? value : kind, attrs });
      }
      if (["accordionOpen", "stepOpen", "tabOpen", "paramOpen"].includes(kind)) {
        reserve(attrs.id);
        if (!attrs.id) {
          const title = attrs.title;
          if (kind === "tabOpen" && title) {
            component.alias = publishedSlug(title, tabs);
          } else if (kind === "stepOpen" && title && !["", "true"].includes(attrs.noAnchor)) {
            const parent = stack.at(-2);
            const size =
              attrs.titleSize ??
              (parent?.kind === "stepsOpen" ? parent.attrs.titleSize : undefined);
            component.alias = ["h2", "h3"].includes(size)
              ? deduplicatePublishedId(publishedSlug(title), toc)
              : publishedSlug(title);
          } else if (kind === "accordionOpen" && title) {
            component.alias = publishedBaseSlug(title.replace(":", "-"), { decamelize: false });
          } else if (kind === "paramOpen") {
            const name = attrs.query ?? attrs.path ?? attrs.body ?? attrs.header ?? attrs.name;
            if (name) {
              component.alias = publishedBaseSlug(`param-${name}`, { decamelize: true });
            }
          }
        }
        componentTargets.push(component);
      }
      for (const key of ["href", "primaryHref", "secondaryHref"]) {
        if (attrs[key]) {
          links.push({ href: md.utils.unescapeAll(attrs[key]), line: lineAt?.(0) });
        }
      }
      continue;
    }
    const children = token.children ?? [];
    scanHtml(
      children.map((child, index) => ({
        html: md.renderer.rules[child.type]
          ? md.renderer.rules[child.type](children, index, md.options, env, md.renderer)
          : md.renderer.renderToken(children, index, md.options),
        lineAt:
          lineAt && inlineLines.has(child)
            ? (offset) => lineAt(inlineLines.get(child) + offset)
            : undefined,
      })),
      token,
    );
  }
  const aliasOwners = new Map();
  for (const candidate of candidates) {
    if (candidate.alias === candidate.id || !candidate.alias) {
      continue;
    }
    const owners = aliasOwners.get(candidate.alias) ?? [];
    owners.push(candidate);
    aliasOwners.set(candidate.alias, owners);
  }
  for (const [alias, owners] of aliasOwners) {
    if (reserved.has(alias) || owners.length !== 1) {
      collisions.push({ id: alias, reason: "compatibility alias collision" });
      continue;
    }
    reserve(alias, owners[0].inline);
    const token = owners[0].token;
    token.meta = { ...token.meta, anchorAlias: alias };
  }
  for (const component of componentTargets) {
    if (!component.id && component.alias) {
      const base = component.alias;
      let count = componentCounts.get(base) ?? 0;
      let id = count ? `${base}-${count}` : base;
      while (reserved.has(id)) {
        id = `${base}-${++count}`;
      }
      componentCounts.set(base, count + 1);
      component.id = id;
      reserve(id);
    }
    if (component.id) {
      if (targets) {
        targets.set(component.id, tokens[tokens.indexOf(component.token) - 1]);
      }
      const encoded = Buffer.from(component.id).toString("base64url");
      component.token.content += `:${encoded}`;
      component.token.children[0].content = component.token.content;
    }
  }
  const addAlias = (target, alias) => {
    if (!target || !alias || reserved.has(alias)) {
      return;
    }
    reserve(alias, target);
    const html = `<span id="${escapeAttr(alias)}" class="anchor-alias" aria-hidden="true"></span>`;
    if (target.type === "html_block") {
      target.content = html + target.content;
    } else if (target.type === "paragraph_open") {
      tokens.splice(tokens.indexOf(target), 0, ...md.parseInline(html, {}));
    } else {
      target.children.unshift(...md.parseInline(html, {})[0].children);
    }
  };
  const outline = parsed.data["x-i18n"]?.source_headings;
  if (
    Array.isArray(outline) &&
    outline.length &&
    outline.every((line) => typeof line === "string" && /^#{1,6} [^\r\n]*$/.test(line))
  ) {
    const sourceHeadings = parseDocsDocument(outline.join("\n\n"), md).tokens.filter(
      (t) => t.type === "heading_open",
    );
    const translated = tokens.flatMap((t, i) =>
      t.type === "heading_open" ? [{ tag: t.tag, inline: tokens[i + 1] }] : [],
    );
    if (
      sourceHeadings.length === translated.length &&
      sourceHeadings.every((t, i) => t.tag === translated[i].tag)
    ) {
      for (const [i, heading] of sourceHeadings.entries()) {
        for (const alias of [heading.attrGet("id"), heading.meta?.anchorAlias]) {
          addAlias(translated[i].inline, alias);
        }
      }
    }
  }
  if (history) {
    const locale = route[1];
    for (const group of [history.headings, history.components]) {
      for (const [id, translations] of Object.entries(group)) {
        const fragment = translations[locale];
        if (typeof fragment !== "string") {
          continue;
        }
        const encoded = encodeURIComponent(fragment);
        const target = targets.get(id) ?? targets.get(encoded);
        addAlias(target, id);
        addAlias(target, encoded);
        if (group === history.headings) {
          addAlias(target, cleanPublishedId(publishedSlug(fragment)));
        }
      }
    }
  }
  return {
    tokens,
    env,
    ids,
    links: links.map(({ href, line }) => {
      const target = relativeDocsHref(href, options);
      return options.mapLink ? options.mapLink(target, line) : target;
    }),
    collisions,
  };
}

const openingDelimiter = /^---[ \t]*\r?\n/u;
const closingDelimiter = /\r?\n---[ \t]*(?:\r?\n|$)/u;

/** @public Consumed by openclaw/docs build.mjs and smoke.mjs through docs sync. */
export function parseFrontmatter(source) {
  const input = String(source).replace(/^\uFEFF/u, "");
  const opening = input.match(openingDelimiter);
  if (!opening) {
    return { data: {}, content: input };
  }

  const frontmatterStart = opening[0].length;
  const closing = closingDelimiter.exec(input.slice(frontmatterStart));
  if (!closing) {
    return { data: {}, content: input };
  }

  const data = parse(input.slice(frontmatterStart, frontmatterStart + closing.index)) ?? {};
  const contentStart = frontmatterStart + closing.index + closing[0].length;
  return { data, content: input.slice(contentStart) };
}

function normalizeEmbeddedMarkdownLinks(body) {
  return body.replace(
    /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]+)\)/g,
    (_, label, href) => `<a href="${escapeAttr(href)}">${escapeHtml(label)}</a>`,
  );
}

function relativeDocsHref(href, { pageRoute } = {}) {
  if (!pageRoute || /^(?:[#/?]|[a-z][a-z0-9+.-]*:)/i.test(href)) {
    return href;
  }
  const url = new URL(href, `https://docs.openclaw.ai${pageRoute}`);
  if (/\.[^/]+$/.test(url.pathname) && !/\.mdx?$/.test(url.pathname)) {
    return href;
  }
  const target = url.pathname.replace(/\.mdx?$/, "").replace(/\/index$/, "") || "/";
  return `${target}${url.search}${url.hash}`;
}

/** @public Consumed by openclaw/docs mdx-ish.mjs through docs sync. */
export function rewriteDocsRelativeLinks(html, options) {
  return html.replace(/<(?:a|span)\b[^>]*>/g, (tag) =>
    tag.replace(/\b(href|data-href)=(['"])(.*?)\2/g, (_, attr, quote, href) => {
      const target = relativeDocsHref(codeParser.utils.unescapeAll(href), options);
      return `${attr}=${quote}${escapeAttr(target)}${quote}`;
    }),
  );
}
