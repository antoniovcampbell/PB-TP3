package com.pbtp1.avaliacoes.config;

import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableFeignClients(basePackages = "com.pbtp1.avaliacoes.client")
public class FeignConfig {
}