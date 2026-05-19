package mth.repository;

import java.util.List;
import mth.models.TaskAssignments;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TaskAssignmentsRepository extends JpaRepository<TaskAssignments, Long> {

    @Query("SELECT a FROM TaskAssignments a ORDER BY a.aid ASC")
    List<TaskAssignments> getAllAssignments();

    @Query("SELECT a FROM TaskAssignments a WHERE a.userId = :uid ORDER BY a.aid ASC")
    List<TaskAssignments> findByUserId(@Param("uid") Long userId);
}
