package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Menus;
import mth.models.Roles;
import mth.services.RolesService;

@RestController
@RequestMapping("/roles")
public class RolesController {

    @Autowired
    RolesService RS;

    // ── Roles ──────────────────────────────────────────────────────────────────

    @GetMapping("/all")
    public Object getAllRoles() {
        return RS.getAllRoles();
    }

    @PostMapping("/add")
    public Object addRole(@RequestBody Roles role) {
        return RS.addRole(role);
    }

    // ── Menus ──────────────────────────────────────────────────────────────────

    @GetMapping("/menus/all")
    public Object getAllMenus() {
        return RS.getAllMenus();
    }

    @PostMapping("/menus/add")
    public Object addMenu(@RequestBody Menus menu) {
        return RS.addMenu(menu);
    }

    // ── Roles Mapping ──────────────────────────────────────────────────────────

    @GetMapping("/mapping/{roleId}")
    public Object getMappedMenus(@PathVariable Long roleId) {
        return RS.getMappedMenus(roleId);
    }

    @PostMapping("/mapping/save")
    public Object saveMapping(@RequestBody Map<String, Object> data) {
        return RS.saveMapping(data);
    }
}
