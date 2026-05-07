package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mth.models.Menus;

@Repository
public interface MenusRepository extends JpaRepository<Menus, Long> {

    @Query("select M from Menus M where M.menu=:menu")
    public Menus findByMenu(@Param("menu") String menu);

    @Query("select M from Menus M")
    public List<Menus> getAllMenus();
}
