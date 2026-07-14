package com.biams.pjar;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class PjarApplication {

    public static void main(String[] args) {
        SpringApplication.run(PjarApplication.class, args);
    }
}
