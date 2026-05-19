package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Tasks;
import mth.services.TaskService;

@RestController
@RequestMapping("/task")
public class TaskController {

    @Autowired TaskService TS;

    // ── Tasks ──────────────────────────────────────────────────────────────────

    @GetMapping("/all")
    public Object getAllTasks(@RequestHeader("Token") String token) {
        return TS.getAllTasks(token);
    }

    @PostMapping("/add")
    public Object addTask(@RequestBody Tasks task, @RequestHeader("Token") String token) {
        return TS.addTask(task, token);
    }

    @DeleteMapping("/delete/{tid}")
    public Object deleteTask(@PathVariable Long tid, @RequestHeader("Token") String token) {
        return TS.deleteTask(tid, token);
    }

    // ── Assignments ────────────────────────────────────────────────────────────

    @GetMapping("/assignments/all")
    public Object getAllAssignments(@RequestHeader("Token") String token) {
        return TS.getAllAssignments(token);
    }

    @GetMapping("/assignments/mine")
    public Object getMyAssignments(@RequestHeader("Token") String token) {
        return TS.getMyAssignments(token);
    }

    @PostMapping("/assignments/add")
    public Object assignTask(@RequestBody Map<String, Object> data, @RequestHeader("Token") String token) {
        return TS.assignTask(data, token);
    }

    @DeleteMapping("/assignments/delete/{aid}")
    public Object deleteAssignment(@PathVariable Long aid, @RequestHeader("Token") String token) {
        return TS.deleteAssignment(aid, token);
    }
}
