package com.mgt.controller;

import com.mgt.model.SmartRecord;
import com.mgt.service.SmartRecordService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/smart-records")
public class SmartRecordController {
    private final SmartRecordService service;
    public SmartRecordController(SmartRecordService service) { this.service = service; }

    @GetMapping
    public List<SmartRecord> all(@RequestParam String module, @RequestParam(required=false) String search) { return service.findAll(module, search); }
    @PostMapping public SmartRecord create(@RequestBody SmartRecord record) { return service.create(record); }
    @PutMapping("/{id}") public SmartRecord update(@PathVariable Integer id, @RequestBody SmartRecord record) { return service.update(id, record); }
    @PatchMapping("/{id}/status") public SmartRecord status(@PathVariable Integer id, @RequestBody Map<String,String> body) { return service.updateStatus(id, body.getOrDefault("status", "Pending")); }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Integer id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
