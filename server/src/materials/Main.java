package materials;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.Executors;

/** Serves the page and nothing else. Schematics are read in the browser and never uploaded. */
public final class Main {
    private static final Map<String, String> MIME = Map.of(
        "html", "text/html; charset=utf-8", "js", "text/javascript; charset=utf-8",
        "css", "text/css; charset=utf-8", "svg", "image/svg+xml", "png", "image/png",
        "ico", "image/x-icon", "json", "application/json", "woff2", "font/woff2", "woff", "font/woff");

    private final Config config;

    private Main(Config config) { this.config = config; }

    public static void main(String[] args) throws IOException {
        new Main(Config.load(args)).start();
    }

    private void start() throws IOException {
        String base = config.basePath();
        HttpServer server = HttpServer.create(new InetSocketAddress(config.host(), config.port()), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext(base.isEmpty() ? "/" : base + "/", this::staticFile);
        if (!base.isEmpty()) {
            server.createContext(base, ex -> {
                ex.getResponseHeaders().set("Location", base + "/");
                ex.sendResponseHeaders(301, -1);
                ex.close();
            });
        }
        server.start();
        System.out.println("Listening on http://" + config.host() + ":" + config.port() + base + "/");
    }

    private void staticFile(HttpExchange ex) throws IOException {
        String path = ex.getRequestURI().getPath();
        if (path.startsWith(config.basePath())) path = path.substring(config.basePath().length());
        if (path.isEmpty() || path.equals("/") || path.contains("..")) path = "/index.html";

        byte[] data = resource("/static" + path);
        if (data == null) { // unknown path: hand back the app shell
            path = "/index.html";
            data = resource("/static/index.html");
        }
        if (data == null) {
            send(ex, 404, "text/plain", "Not found".getBytes(StandardCharsets.UTF_8));
            return;
        }
        if (path.startsWith("/assets/")) ex.getResponseHeaders().set("Cache-Control", "public, max-age=31536000, immutable");
        String ext = path.substring(path.lastIndexOf('.') + 1);
        send(ex, 200, MIME.getOrDefault(ext, "application/octet-stream"), data);
    }

    private static byte[] resource(String name) throws IOException {
        try (InputStream in = Main.class.getResourceAsStream(name)) {
            return in == null ? null : in.readAllBytes();
        }
    }

    private static void send(HttpExchange ex, int status, String type, byte[] body) throws IOException {
        ex.getResponseHeaders().set("Content-Type", type);
        ex.sendResponseHeaders(status, body.length);
        try (OutputStream out = ex.getResponseBody()) { out.write(body); }
    }
}
