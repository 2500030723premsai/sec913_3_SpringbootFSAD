package mth.repository;

import java.util.List;
import mth.models.Tasks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TasksRepository extends JpaRepository<Tasks, Long> {

    @Query("SELECT t FROM Tasks t ORDER BY t.tid ASC")
    List<Tasks> getAllTasks();
}
