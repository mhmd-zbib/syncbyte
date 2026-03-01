package dev.syncbyte.security;

import dev.syncbyte.security.annotation.PublicApi;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.ApplicationListener;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.core.annotation.AnnotationUtils;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Component
public class PublicApiRequestMatcher implements RequestMatcher, ApplicationListener<ContextRefreshedEvent> {

    private static final PathPatternParser PARSER = PathPatternParser.defaultInstance;

    private final List<PathPattern> patterns = new CopyOnWriteArrayList<>();
    private final Map<PathPattern, Set<String>> methodConstraints = new ConcurrentHashMap<>();
    private boolean initialized = false;

    @Override
    public synchronized void onApplicationEvent(ContextRefreshedEvent event) {
        if (initialized) return;
        initialized = true;

        event.getApplicationContext()
                .getBeansOfType(RequestMappingHandlerMapping.class)
                .values()
                .forEach(mapping -> mapping.getHandlerMethods().forEach((info, method) -> {
                    boolean isPublic = method.hasMethodAnnotation(PublicApi.class)
                            || AnnotationUtils.findAnnotation(method.getBeanType(), PublicApi.class) != null;

                    if (isPublic) {
                        Set<String> httpMethods = info.getMethodsCondition().getMethods().stream()
                                .map(RequestMethod::name)
                                .collect(Collectors.toSet());
                        info.getPatternValues().forEach(p -> register(p, httpMethods));
                    }
                }));
    }

    private void register(String pattern, Set<String> httpMethods) {
        PathPattern parsed = PARSER.parse(pattern);
        patterns.add(parsed);
        if (!httpMethods.isEmpty()) {
            methodConstraints.put(parsed, httpMethods);
        }
    }

    @Override
    public boolean matches(HttpServletRequest request) {
        var path = org.springframework.http.server.PathContainer.parsePath(request.getServletPath());
        return patterns.stream().anyMatch(pattern -> {
            if (!pattern.matches(path)) return false;
            Set<String> methods = methodConstraints.get(pattern);
            return methods == null || methods.contains(request.getMethod());
        });
    }
}
