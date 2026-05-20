package main

import (
	"media-security/db"
	"media-security/handlers"
	"media-security/middleware"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"golang.org/x/time/rate"
)

func main() {
	godotenv.Load()
	db.Connect()

	r := gin.Default()

	// CORS
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "http://localhost:3000")
		c.Header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Authorization,Content-Type")
		c.Header("Access-Control-Allow-Credentials", "true")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Rate limiter для /auth/login
	loginLimiter := make(map[string]*rateLimiterEntry)
	_ = loginLimiter

	api := r.Group("/api")

	// Auth routes
	auth := api.Group("/auth")
	{
		auth.POST("/register", handlers.Register)
		auth.POST("/login", rateLimitMiddleware(), handlers.Login)
		auth.POST("/refresh", handlers.Refresh)
		auth.POST("/logout", handlers.Logout)
	}

	// User routes
	users := api.Group("/users", middleware.AuthRequired())
	{
		users.GET("", middleware.RoleRequired("admin"), handlers.GetUsers)
		users.GET("/me", handlers.GetMe)
		users.PUT("/:id", middleware.RoleRequired("admin"), handlers.UpdateUser)
		users.DELETE("/:id", middleware.RoleRequired("admin"), handlers.DeleteUser)
	}

	// Sources routes
	sources := api.Group("/sources", middleware.AuthRequired())
	{
		sources.GET("", handlers.GetSources)
		sources.POST("", middleware.RoleRequired("admin"), handlers.CreateSource)
		sources.PUT("/:id", middleware.RoleRequired("admin", "editor"), handlers.UpdateSource)
		sources.DELETE("/:id", middleware.RoleRequired("admin"), handlers.DeleteSource)
	}

	// Publications routes
	pubs := api.Group("/publications", middleware.AuthRequired())
	{
		pubs.GET("", handlers.GetPublications)
		pubs.GET("/:id", handlers.GetPublication)
		pubs.POST("", middleware.RoleRequired("editor", "admin"), handlers.CreatePublication)
		pubs.PUT("/:id", middleware.RoleRequired("editor", "admin"), handlers.UpdatePublication)
		pubs.DELETE("/:id", middleware.RoleRequired("admin"), handlers.DeletePublication)
		pubs.PATCH("/:id/status", middleware.RoleRequired("verifier", "admin"), handlers.UpdatePublicationStatus)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	r.Run(":" + port)
}

// Rate limiting — max 5 запросов за 15 минут с одного IP
type rateLimiterEntry struct {
	limiter  *rate.Limiter
	lastSeen time.Time
}

var ipLimiters = make(map[string]*rateLimiterEntry)

func rateLimitMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		if _, exists := ipLimiters[ip]; !exists {
			// 5 tokens, refill 1 per 3 min => 5 per 15 min
			ipLimiters[ip] = &rateLimiterEntry{
				limiter: rate.NewLimiter(rate.Every(3*time.Minute), 5),
			}
		}
		ipLimiters[ip].lastSeen = time.Now()
		if !ipLimiters[ip].limiter.Allow() {
			c.JSON(429, gin.H{"error": "too many attempts, try again later"})
			c.Abort()
			return
		}
		c.Next()
	}
}
