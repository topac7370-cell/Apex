package ir.apex.bridge;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import org.bukkit.Bukkit;
import org.bukkit.ChatColor;
import org.bukkit.OfflinePlayer;
import org.bukkit.command.Command;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.scheduler.BukkitTask;

import java.io.File;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

public final class ApexBridgePlugin extends JavaPlugin implements Listener {
    private final Gson gson = new Gson();
    private final AtomicBoolean polling = new AtomicBoolean(false);
    /** نتیجه‌هایی که هنوز سایت تأییدشان نکرده؛ تا موفقیت روی دیسک می‌مانند. */
    private final Map<String, JsonObject> pendingResults = new LinkedHashMap<>();
    private HttpClient httpClient;
    private BukkitTask pollTask;
    private String websiteUrl;
    private String token;
    private boolean debug;
    private File pendingFile;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        loadSettings();
        pendingFile = new File(getDataFolder(), "pending-results.json");
        loadPendingResults();
        httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        Bukkit.getPluginManager().registerEvents(this, this);
        if (getCommand("apex") != null) getCommand("apex").setExecutor(this);
        if (getCommand("apexbridge") != null) getCommand("apexbridge").setExecutor(this);
        schedulePolling();
        if (getConfig().getBoolean("scan-known-players", true)) {
            Bukkit.getScheduler().runTaskLaterAsynchronously(this, this::scanKnownPlayers, 60L);
        }
        getLogger().info("ApexBridge enabled. Website: " + websiteUrl
                + (token.isBlank() ? " (token missing!)" : ""));
    }

    @Override
    public void onDisable() {
        if (pollTask != null) pollTask.cancel();
        flushPendingResults();
        getLogger().info("ApexBridge disabled.");
    }

    private void loadSettings() {
        websiteUrl = getConfig().getString("website-url", "https://your-domain.ir").trim().replaceAll("/+$", "");
        token = getConfig().getString("token", "").trim();
        debug = getConfig().getBoolean("debug", false);
    }

    private void schedulePolling() {
        if (pollTask != null) pollTask.cancel();
        long interval = Math.max(2L, getConfig().getLong("poll-interval-seconds", 4L)) * 20L;
        pollTask = Bukkit.getScheduler().runTaskTimerAsynchronously(this, this::poll, 40L, interval);
    }

    private boolean tokenUsable() {
        return !token.isBlank() && !token.contains("PASTE_YOUR") && token.length() >= 16;
    }

    private void poll() {
        if (!tokenUsable()) return;
        if (!polling.compareAndSet(false, true)) return;
        try {
            // اول نتیجه‌های تحویل‌نشده را بفرست؛ اگر سایت در دسترس باشد صف خالی می‌شود.
            flushPendingResults();

            JsonObject body = new JsonObject();
            body.addProperty("version", Bukkit.getVersion());
            body.addProperty("maxPlayers", Bukkit.getMaxPlayers());

            ServerSnapshot snapshot = callSync(() -> {
                JsonArray players = new JsonArray();
                for (Player player : Bukkit.getOnlinePlayers()) {
                    JsonObject json = new JsonObject();
                    json.addProperty("uuid", player.getUniqueId().toString());
                    json.addProperty("name", player.getName());
                    players.add(json);
                }
                JsonArray plugins = new JsonArray();
                for (org.bukkit.plugin.Plugin plugin : Bukkit.getPluginManager().getPlugins()) {
                    plugins.add(plugin.getName());
                }
                return new ServerSnapshot(players, plugins);
            });
            if (snapshot != null) {
                body.addProperty("playerCount", snapshot.players().size());
                body.add("players", snapshot.players());
                body.add("plugins", snapshot.plugins());
            }

            JsonObject response = post("/api/plugin/poll", body);
            if (response == null) return;

            JsonArray deliveries = response.getAsJsonArray("deliveries");
            if (deliveries != null) {
                for (JsonElement element : deliveries) {
                    JsonObject delivery = element.getAsJsonObject();
                    executeDelivery(delivery.get("id").getAsString(), delivery.get("command").getAsString());
                }
            }
            JsonArray commands = response.getAsJsonArray("commands");
            if (commands != null) {
                for (JsonElement element : commands) {
                    JsonObject command = element.getAsJsonObject();
                    executeConsoleJob(command.get("id").getAsString(), command.get("command").getAsString());
                }
            }
        } catch (Exception exception) {
            debug("Poll failed: " + exception.getMessage());
        } finally {
            polling.set(false);
        }
    }

    private void executeDelivery(String id, String command) {
        Bukkit.getScheduler().runTask(this, () -> {
            boolean success = false;
            String error = null;
            String output;
            try {
                success = Bukkit.dispatchCommand(Bukkit.getConsoleSender(), command);
                if (!success) error = "دستور توسط سرور اجرا نشد (dispatchCommand=false)";
            } catch (Exception exception) {
                error = exception.getClass().getSimpleName() + ": " + exception.getMessage();
            }
            output = success ? "OK" : String.valueOf(error);
            JsonObject ack = new JsonObject();
            ack.addProperty("deliveryId", id);
            ack.addProperty("success", success);
            if (error != null) ack.addProperty("error", error);
            ack.addProperty("output", output);
            queueResult("d:" + id, ack);
            debug("Delivery " + id + " -> " + (success ? "OK" : error));
        });
    }

    private void executeConsoleJob(String id, String command) {
        Bukkit.getScheduler().runTask(this, () -> {
            boolean success = false;
            String error = null;
            try {
                success = Bukkit.dispatchCommand(Bukkit.getConsoleSender(), command);
                if (!success) error = "دستور توسط سرور شناسایی نشد یا اجرا نشد.";
            } catch (Exception exception) {
                error = exception.getClass().getSimpleName() + ": " + exception.getMessage();
            }
            JsonObject ack = new JsonObject();
            ack.addProperty("commandJobId", id);
            ack.addProperty("success", success);
            ack.addProperty("output", success ? "دستور با موفقیت روی Console اجرا شد." : String.valueOf(error));
            if (error != null) ack.addProperty("error", error);
            queueResult("j:" + id, ack);
        });
    }

    // ------------------------------------------------------------------
    // نتایج تأییدنشده: تا وقتی سایت 200 برنگرداند، دوباره ارسال می‌شوند
    // ------------------------------------------------------------------

    private void queueResult(String key, JsonObject payload) {
        // این متد روی Main Thread صدا زده می‌شود؛ فقط صف/دیسک، بدون هیچ درخواست شبکه‌ای.
        if (pendingResults.putIfAbsent(key, payload) == null) {
            savePendingResults();
            Bukkit.getScheduler().runTaskAsynchronously(this, this::flushPendingResults);
        }
    }

    private synchronized void flushPendingResults() {
        if (pendingResults.isEmpty() || !tokenUsable()) return;
        Map<String, JsonObject> snapshot = new LinkedHashMap<>(pendingResults);
        for (Map.Entry<String, JsonObject> entry : snapshot.entrySet()) {
            JsonObject response = post("/api/plugin/ack", entry.getValue());
            if (response != null && response.has("ok") && response.get("ok").getAsBoolean()) {
                pendingResults.remove(entry.getKey());
            } else {
                // یک بار خطا کافی است؛ بقیه در پول بعدی ارسال می‌شوند تا سایت را تحت فشار نگذاریم.
                break;
            }
        }
        savePendingResults();
    }

    private void loadPendingResults() {
        try {
            if (pendingFile == null || !pendingFile.exists()) return;
            String json = Files.readString(pendingFile.toPath(), StandardCharsets.UTF_8);
            JsonArray array = JsonParser.parseString(json).getAsJsonArray();
            for (JsonElement element : array) {
                JsonObject object = element.getAsJsonObject();
                if (object.has("key") && object.has("payload")) {
                    pendingResults.put(object.get("key").getAsString(), object.getAsJsonObject("payload"));
                }
            }
            if (!pendingResults.isEmpty()) {
                getLogger().info("Loaded " + pendingResults.size() + " unacknowledged result(s) from disk.");
            }
        } catch (Exception exception) {
            debug("Could not load pending results: " + exception.getMessage());
        }
    }

    private void savePendingResults() {
        try {
            JsonArray array = new JsonArray();
            for (Map.Entry<String, JsonObject> entry : pendingResults.entrySet()) {
                JsonObject wrapper = new JsonObject();
                wrapper.addProperty("key", entry.getKey());
                wrapper.add("payload", entry.getValue());
                array.add(wrapper);
            }
            if (pendingFile.getParentFile() != null) pendingFile.getParentFile().mkdirs();
            Files.writeString(pendingFile.toPath(), gson.toJson(array), StandardCharsets.UTF_8);
        } catch (Exception exception) {
            debug("Could not save pending results: " + exception.getMessage());
        }
    }

    // ------------------------------------------------------------------
    // ثبت بازیکنان گذشته و ورودهای جدید
    // ------------------------------------------------------------------

    @EventHandler
    public void onPlayerJoin(PlayerJoinEvent event) {
        Player player = event.getPlayer();
        JsonObject body = playerJson(player.getUniqueId(), player.getName(), player.getFirstPlayed(), player.getLastPlayed());
        Bukkit.getScheduler().runTaskAsynchronously(this, () -> post("/api/plugin/player-seen", body));
    }

    /**
     * اسکن یوزرکش و فایل‌های playerdata؛ همه‌ی خواندن‌ها/نوشتن‌ها فقط روی Main Thread انجام می‌شوند
     * و ارتباط شبکه‌ای به‌صورت async است.
     */
    private void scanKnownPlayers() {
        Map<UUID, String> names = new HashMap<>();
        Map<UUID, Long> firstPlayed = new HashMap<>();
        Map<UUID, Long> lastPlayed = new HashMap<>();
        Map<String, String> userCache;
        try {
            userCache = callSync(this::readUserCache);
        } catch (Exception exception) {
            userCache = null;
        }
        if (userCache != null) {
            for (Map.Entry<String, String> entry : userCache.entrySet()) {
                try {
                    names.put(UUID.fromString(entry.getKey()), entry.getValue());
                } catch (IllegalArgumentException ignored) {
                }
            }
        }
        try {
            Integer scanned = callSync(() -> {
                int found = 0;
                for (OfflinePlayer player : Bukkit.getOfflinePlayers()) {
                    if (player.getName() != null) {
                        names.putIfAbsent(player.getUniqueId(), player.getName());
                        firstPlayed.putIfAbsent(player.getUniqueId(), player.getFirstPlayed());
                        lastPlayed.putIfAbsent(player.getUniqueId(), player.getLastPlayed());
                        found++;
                    }
                }
                return found;
            });
            getLogger().info("Known player scan found " + scanned + " profile(s).");
        } catch (Exception exception) {
            getLogger().warning("Known player scan failed: " + exception.getMessage());
            return;
        }

        int sent = 0;
        for (Map.Entry<UUID, String> entry : names.entrySet()) {
            String name = entry.getValue();
            if (name == null || name.isBlank()) continue;
            if (!tokenUsable()) break;
            JsonObject body = playerJson(entry.getKey(), name, firstPlayed.getOrDefault(entry.getKey(), 0L), lastPlayed.getOrDefault(entry.getKey(), 0L));
            if (post("/api/plugin/player-seen", body) != null) sent++;
            try {
                Thread.sleep(12L);
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        getLogger().info("Known player scan finished. Sent " + sent + " profile(s).");
    }

    private Map<String, String> readUserCache() {
        Map<String, String> result = new HashMap<>();
        try {
            File cache = new File(Bukkit.getWorldContainer(), "usercache.json");
            if (!cache.exists()) return result;
            String json = Files.readString(cache.toPath(), StandardCharsets.UTF_8);
            JsonArray array = JsonParser.parseString(json).getAsJsonArray();
            for (JsonElement element : array) {
                JsonObject object = element.getAsJsonObject();
                if (object.has("uuid") && object.has("name")) {
                    result.put(object.get("uuid").getAsString().toLowerCase(), object.get("name").getAsString());
                }
            }
        } catch (Exception exception) {
            debug("Could not read usercache.json: " + exception.getMessage());
        }
        return result;
    }

    private JsonObject playerJson(UUID uuid, String name, long firstPlayedAt, long lastPlayedAt) {
        JsonObject body = new JsonObject();
        body.addProperty("uuid", uuid.toString());
        body.addProperty("name", name);
        if (firstPlayedAt > 0) body.addProperty("firstSeenAt", Instant.ofEpochMilli(firstPlayedAt).toString());
        if (lastPlayedAt > 0) body.addProperty("lastSeenAt", Instant.ofEpochMilli(lastPlayedAt).toString());
        return body;
    }

    // ------------------------------------------------------------------
    // دستورها
    // ------------------------------------------------------------------

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (command.getName().equalsIgnoreCase("apexbridge")) {
            if (!sender.hasPermission("apexbridge.admin")) {
                sender.sendMessage(color("&cYou do not have permission."));
                return true;
            }
            if (args.length == 1 && args[0].equalsIgnoreCase("reload")) {
                reloadConfig();
                loadSettings();
                schedulePolling();
                sender.sendMessage(color("&aApexBridge config reloaded."));
                return true;
            }
            if (args.length == 1 && args[0].equalsIgnoreCase("status")) {
                sender.sendMessage(color("&bApexBridge &7website: &f" + websiteUrl));
                sender.sendMessage(color("&7Token configured: &f" + tokenUsable()));
                sender.sendMessage(color("&7Poll interval: &f" + getConfig().getLong("poll-interval-seconds", 4L) + "s"));
                sender.sendMessage(color("&7Unacknowledged results: &f" + pendingResults.size()));
                return true;
            }
            sender.sendMessage(color("&eUsage: /apexbridge <reload|status>"));
            return true;
        }

        if (!(sender instanceof Player player)) {
            sender.sendMessage("This command is player-only.");
            return true;
        }
        if (!tokenUsable()) {
            player.sendMessage(color("&cApexBridge روی سایت تنظیم نشده است. مدیر سرور باید token را در config.yml بگذارد."));
            return true;
        }
        if (args.length == 2 && args[0].equalsIgnoreCase("verify")) {
            String code = args[1].trim();
            if (!code.matches("\\d{6}")) {
                player.sendMessage(color("&cکد باید ۶ رقم باشد. از داشبورد سایت کد بگیر."));
                return true;
            }
            player.sendMessage(color("&eدر حال بررسی کد اتصال..."));
            JsonObject body = new JsonObject();
            body.addProperty("username", player.getName());
            body.addProperty("uuid", player.getUniqueId().toString());
            body.addProperty("code", code);
            Bukkit.getScheduler().runTaskAsynchronously(this, () -> {
                JsonObject response = post("/api/plugin/verify-link", body);
                boolean ok = response != null && response.has("ok") && response.get("ok").getAsBoolean();
                String message = response != null && response.has("message")
                        ? response.get("message").getAsString()
                        : "ارتباط با سایت برقرار نشد. کمی بعد دوباره تلاش کن.";
                Bukkit.getScheduler().runTask(this, () -> player.sendMessage(color((ok ? "&a" : "&c") + message)));
            });
            return true;
        }
        if (args.length == 0) {
            player.sendMessage(color("&bApex &7» &f/apex verify <code>"));
            return true;
        }
        player.sendMessage(color("&bApex &7» &f/apex verify <code>"));
        return true;
    }

    // ------------------------------------------------------------------
    // HTTP
    // ------------------------------------------------------------------

    /** ارسال همگام (روی thread غیر-main)؛ در صورت موفقیت JSON پاسخ را برمی‌گرداند. */
    private JsonObject post(String path, JsonObject body) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(websiteUrl + path))
                    .timeout(Duration.ofSeconds(15))
                    .header("Authorization", "Bearer " + token)
                    .header("Content-Type", "application/json; charset=utf-8")
                    .header("Accept", "application/json")
                    .header("User-Agent", "ApexBridge/1.1")
                    .POST(HttpRequest.BodyPublishers.ofString(gson.toJson(body), StandardCharsets.UTF_8))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                debug("HTTP " + response.statusCode() + " from " + path + ": " + response.body());
                return null;
            }
            try {
                return JsonParser.parseString(response.body()).getAsJsonObject();
            } catch (Exception exception) {
                debug("Invalid JSON from " + path + ": " + exception.getMessage());
                return null;
            }
        } catch (Exception exception) {
            debug("Request to " + path + " failed: " + exception.getMessage());
            return null;
        }
    }

    private <T> T callSync(java.util.concurrent.Callable<T> callable) {
        try {
            return Bukkit.getScheduler().callSyncMethod(this, callable).get(15, TimeUnit.SECONDS);
        } catch (Exception exception) {
            debug("Sync call failed: " + exception.getMessage());
            return null;
        }
    }

    private String color(String value) {
        return ChatColor.translateAlternateColorCodes('&', value);
    }

    private void debug(String message) {
        if (debug) getLogger().info("[debug] " + message);
    }

    private record ServerSnapshot(JsonArray players, JsonArray plugins) {
    }
}
