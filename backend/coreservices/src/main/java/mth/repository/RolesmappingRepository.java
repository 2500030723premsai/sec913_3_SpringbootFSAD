package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import mth.models.Rolesmapping;
import mth.models.RolesmappingId;

@Repository
public interface RolesmappingRepository extends JpaRepository<Rolesmapping, RolesmappingId> {

    @Query("select RM from Rolesmapping RM where RM.role=:role")
    public List<Rolesmapping> findByRole(@Param("role") Long role);

    @Modifying
    @Transactional
    @Query("delete from Rolesmapping RM where RM.role=:role")
    public void deleteByRole(@Param("role") Long role);

    @Modifying
    @Transactional
    @Query("delete from Rolesmapping RM where RM.mid=:mid")
    public void deleteByMid(@Param("mid") Long mid);
}
