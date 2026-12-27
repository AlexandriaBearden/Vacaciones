FROM eclipse-temurin:17-jdk

WORKDIR /app

COPY . .

RUN sed -i 's/\r$//' mvnw && sh ./mvnw clean package -DskipTests

EXPOSE 8080

CMD ["java", "-jar", "target/vacaciones-api-0.0.1-SNAPSHOT.jar"]
