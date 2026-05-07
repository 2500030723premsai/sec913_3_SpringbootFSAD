package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mth.models.Roles;

@Repository
public interface RolesRepository extends JpaRepository<Roles, Long> {

    @Query("select R from Roles R where R.rolename=:rolename")
    public Roles findByRolename(@Param("rolename") String rolename);

    @Query("select R from Roles R")
    public List<Roles> getAllRoles();
}
