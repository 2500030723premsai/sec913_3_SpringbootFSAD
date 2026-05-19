package mth.models;

import jakarta.persistence.*;

@Entity
@Table(name = "task_assignments")
public class TaskAssignments {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long aid;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Long taskId;

    @Column(nullable = false)
    private String dueDate;   // stored as "YYYY-MM-DD"

    @Column(nullable = false)
    private int dueHour;

    @Column(nullable = false)
    private int dueMinute;

    @Column(nullable = false)
    private String status;    // "Pending", "In Progress", "Completed"

    public Long getAid() { return aid; }
    public void setAid(Long aid) { this.aid = aid; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public int getDueHour() { return dueHour; }
    public void setDueHour(int dueHour) { this.dueHour = dueHour; }

    public int getDueMinute() { return dueMinute; }
    public void setDueMinute(int dueMinute) { this.dueMinute = dueMinute; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
