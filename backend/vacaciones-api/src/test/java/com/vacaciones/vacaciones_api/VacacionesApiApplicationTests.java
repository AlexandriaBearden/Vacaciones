package com.vacaciones.vacaciones_api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:startup;MODE=MySQL",
        "spring.jpa.hibernate.ddl-auto=create-drop"})
class VacacionesApiApplicationTests {

	@Test
	void contextLoads() {
	}

}
