
import { world, system } from "@minecraft/server";

const JAIL_PROPERTY = "ap:jail_end";
const PREFIX = "§c§lAP JAIL §r";

function formatTime(milliseconds) {
    const total = Math.max(0, Math.floor(milliseconds / 1000));

    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;

    const pad = n => String(n).padStart(2, "0");

    return `${pad(days)} : ${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;
}

// سجن اللاعب الذي نفّذ الأمر
function jailPlayer(player, durationSeconds) {
    const endTime = Date.now() + durationSeconds * 1000;

    player.setDynamicProperty(JAIL_PROPERTY, endTime);

    player.sendMessage(
        `${PREFIX} §fتم تسجيل عقوبتك بنجاح.`
    );
}

// فك السجن
function unjailPlayer(player) {
    player.setDynamicProperty(JAIL_PROPERTY, 0);

    player.sendMessage(
        "§a[AP JAIL] §fتم إنهاء العقوبة."
    );
}

// استقبال أوامر Script Event
system.afterEvents.scriptEventReceive.subscribe((event) => {
    const player = event.sourceEntity;

    if (!player || player.typeId !== "minecraft:player") return;

    const duration = Number(event.message);

    if (event.id === "ap:jail") {
        if (!Number.isFinite(duration) || duration <= 0) {
            player.sendMessage("§cاكتب مدة صحيحة بالثواني.");
            return;
        }

        jailPlayer(player, duration);
    }

    if (event.id === "ap:unjail") {
        unjailPlayer(player);
    }
});

// تحديث المؤقت لجميع اللاعبين
system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
        const endTime = player.getDynamicProperty(JAIL_PROPERTY);

        if (typeof endTime !== "number" || endTime <= 0) {
            continue;
        }

        const remaining = endTime - Date.now();

        if (remaining <= 0) {
            unjailPlayer(player);
            player.sendMessage("§a§lانتهت مدة السجن!");
            continue;
        }

        const timer = formatTime(remaining);

        player.onScreenDisplay.setActionBar(
            `§c§lAP JAIL §r§8| §f${timer} §8| §cIN JAIL`
        );
    }
}, 20);

console.warn("[AP JAIL] System loaded successfully.");
