
import { world, system } from "@minecraft/server";

// =====================================
// AP SMP - AUTOMATIC EVENT ANNOUNCER
// إعلان فعالية تلقائي كل 8 ساعات
// =====================================

const INTERVAL = 8 * 60 * 60 * 1000;
const NEXT_EVENT_KEY = "ap:event_next_at";

// اسم موقع الفعالية
const EVENT_LOCATION = "المنطقة السرية تحت الأرض";

// رسالة الإعلان
function announceEvent() {
    world.sendMessage("§6§l━━━━━━━━━━━━━━━━━━━━");
    world.sendMessage("§e§l          ✦ AP SMP ✦");
    world.sendMessage("§c§l       فعالية جديدة!");
    world.sendMessage("§fاستعدوا يا أبطال!");
    world.sendMessage("§eبدأت فعالية جديدة الآن!");
    world.sendMessage("§dموقع الفعالية: §f" + EVENT_LOCATION);
    world.sendMessage("§aجهّزوا أنفسكم للمفاجأة!");
    world.sendMessage("§6§l━━━━━━━━━━━━━━━━━━━━");

    // تحديد موعد الإعلان القادم
    world.setDynamicProperty(
        NEXT_EVENT_KEY,
        Date.now() + INTERVAL
    );
}

// فحص موعد الفعالية
function checkSchedule() {
    try {
        const nextEvent = world.getDynamicProperty(
            NEXT_EVENT_KEY
        );

        // أول تشغيل للنظام
        if (
            typeof nextEvent !== "number" ||
            !Number.isFinite(nextEvent)
        ) {
            world.setDynamicProperty(
                NEXT_EVENT_KEY,
                Date.now() + INTERVAL
            );

            world.sendMessage(
                "§a[AP SMP] §fتم تشغيل نظام الفعاليات! الإعلان القادم بعد 8 ساعات."
            );
            return;
        }

        // موعد الإعلان وصل
        if (Date.now() >= nextEvent) {
            announceEvent();
        }

    } catch (error) {
        console.warn("[AP EVENT] " + String(error));
    }
}

// تشغيل النظام بعد تحميل العالم
world.afterEvents.worldLoad.subscribe(() => {
    checkSchedule();

    // فحص كل دقيقة
    system.runInterval(checkSchedule, 1200);
});
