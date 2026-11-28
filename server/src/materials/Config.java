package materials;

import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

record Config(String host, int port, String basePath) {

    private static final String TEMPLATE = """
        # Checklist configuration. Restart the server after editing.

        # Address and port to listen on. Use 127.0.0.1 if a reverse proxy sits in front.
        host=0.0.0.0
        port=8080

        # Only needed if your reverse proxy does not strip the URL prefix, e.g. /materials
        base-path=
        """;

    static Config load(String[] args) throws IOException {
        Path file = Path.of("config.properties");
        String portArg = null;
        for (int i = 0; i + 1 < args.length; i++) {
            switch (args[i]) {
                case "--config" -> file = Path.of(args[i + 1]);
                case "--port" -> portArg = args[i + 1];
                default -> { }
            }
        }

        Properties p = new Properties();
        if (Files.exists(file)) {
            try (Reader in = Files.newBufferedReader(file)) { p.load(in); }
        } else {
            Files.writeString(file, TEMPLATE);
            System.out.println("Wrote a default config to " + file.toAbsolutePath());
        }

        // precedence: command line > environment > config file
        int port = Integer.parseInt(first(portArg, System.getenv("PORT"), p.getProperty("port"), "8080"));
        String base = p.getProperty("base-path", "").trim();
        if (base.endsWith("/")) base = base.substring(0, base.length() - 1);
        if (!base.isEmpty() && !base.startsWith("/")) base = "/" + base;
        return new Config(p.getProperty("host", "0.0.0.0").trim(), port, base);
    }

    private static String first(String... values) {
        for (String v : values) if (v != null && !v.isBlank()) return v.trim();
        return "";
    }
}
