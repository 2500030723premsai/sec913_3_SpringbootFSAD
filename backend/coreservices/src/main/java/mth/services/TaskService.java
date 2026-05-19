package mth.services;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.TaskAssignments;
import mth.models.Tasks;
import mth.models.Users;
import mth.repository.TaskAssignmentsRepository;
import mth.repository.TasksRepository;
import mth.repository.UsersRepository;

@Service
public class TaskService {

    @Autowired TasksRepository TR;
    @Autowired TaskAssignmentsRepository TAR;
    @Autowired UsersRepository UR;
    @Autowired JwtService JWT;

    // ── Tasks CRUD ─────────────────────────────────────────────────────────────

    public Object getAllTasks(String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            JWT.validateJWT(token);
            List<Tasks> tasks = TR.getAllTasks();
            res.put("code", 200);
            res.put("tasks", tasks);
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object addTask(Tasks task, String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            JWT.validateJWT(token);
            if (task.getTaskname() == null || task.getTaskname().trim().isEmpty()) {
                res.put("code", 400);
                res.put("message", "Task name cannot be empty.");
                return res;
            }
            task.setTaskname(task.getTaskname().trim());
            TR.save(task);
            res.put("code", 200);
            res.put("message", "Task added successfully.");
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object deleteTask(Long tid, String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            JWT.validateJWT(token);
            TR.deleteById(tid);
            res.put("code", 200);
            res.put("message", "Task deleted successfully.");
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    // ── Assignments ────────────────────────────────────────────────────────────

    public Object getAllAssignments(String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            JWT.validateJWT(token);
            List<TaskAssignments> assignments = TAR.getAllAssignments();

            // Enrich with user fullname and task name
            List<Map<String, Object>> enriched = new ArrayList<>();
            for (TaskAssignments a : assignments) {
                Map<String, Object> row = new HashMap<>();
                row.put("aid", a.getAid());
                row.put("userId", a.getUserId());
                row.put("taskId", a.getTaskId());
                row.put("dueDate", a.getDueDate());
                row.put("dueHour", a.getDueHour());
                row.put("dueMinute", a.getDueMinute());
                row.put("status", a.getStatus());

                Users u = UR.findById(a.getUserId()).orElse(null);
                row.put("username", u != null ? u.getFullname() : "Unknown");

                Tasks t = TR.findById(a.getTaskId()).orElse(null);
                row.put("taskname", t != null ? t.getTaskname() : "Unknown");
                row.put("taskdescription", t != null ? t.getTaskdescription() : "");

                enriched.add(row);
            }

            res.put("code", 200);
            res.put("assignments", enriched);
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object getMyAssignments(String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            Map<String, Object> payload = JWT.validateJWT(token);
            String email = (String) payload.get("username");
            Users user = UR.findByEmail(email);
            if (user == null) {
                res.put("code", 404);
                res.put("message", "User not found.");
                return res;
            }
            List<TaskAssignments> assignments = TAR.findByUserId(user.getId());
            List<Map<String, Object>> enriched = new ArrayList<>();
            for (TaskAssignments a : assignments) {
                Map<String, Object> row = new HashMap<>();
                row.put("aid", a.getAid());
                row.put("dueDate", a.getDueDate());
                row.put("dueHour", a.getDueHour());
                row.put("dueMinute", a.getDueMinute());
                row.put("status", a.getStatus());
                Tasks t = TR.findById(a.getTaskId()).orElse(null);
                row.put("taskname", t != null ? t.getTaskname() : "Unknown");
                row.put("taskdescription", t != null ? t.getTaskdescription() : "");
                enriched.add(row);
            }
            res.put("code", 200);
            res.put("assignments", enriched);
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object assignTask(Map<String, Object> data, String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            JWT.validateJWT(token);
            TaskAssignments ta = new TaskAssignments();
            ta.setUserId(Long.valueOf(data.get("userId").toString()));
            ta.setTaskId(Long.valueOf(data.get("taskId").toString()));
            ta.setDueDate(data.get("dueDate").toString());
            ta.setDueHour(Integer.parseInt(data.get("dueHour").toString()));
            ta.setDueMinute(Integer.parseInt(data.get("dueMinute").toString()));
            ta.setStatus("Pending");
            TAR.save(ta);
            res.put("code", 200);
            res.put("message", "Task assigned successfully.");
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }

    public Object deleteAssignment(Long aid, String token) {
        Map<String, Object> res = new HashMap<>();
        try {
            JWT.validateJWT(token);
            TAR.deleteById(aid);
            res.put("code", 200);
            res.put("message", "Assignment deleted.");
        } catch (Exception e) {
            res.put("code", 500);
            res.put("message", e.getMessage());
        }
        return res;
    }
}
