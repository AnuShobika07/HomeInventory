package com.homeinventory.homeinventory_backend;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
public class Test {
    @GetMapping("*")
    public String getMethodName() {
        return "me";
    }
    
    
}
