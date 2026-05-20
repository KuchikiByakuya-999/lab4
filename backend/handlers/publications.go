package handlers

import (
	"media-security/db"
	"media-security/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

func GetPublications(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	status := c.Query("status")
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}
	offset := (page - 1) * limit

	var publications []models.Publication
	query := db.DB.Preload("Source").Preload("Author").
		Order("created_at DESC").
		Limit(limit).
		Offset(offset)

	if status != "" {
		query = query.Where("status = ?", status)
	}

	query.Find(&publications)
	c.JSON(http.StatusOK, publications)
}

func GetPublication(c *gin.Context) {
	id := c.Param("id")
	var pub models.Publication
	result := db.DB.Preload("Source").Preload("Author").
		Where("id = ?", id).First(&pub)
	if result.Error == gorm.ErrRecordNotFound {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, pub)
}

func CreatePublication(c *gin.Context) {
	var req models.CreatePublicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("userID")
	uid, _ := uuid.Parse(userID.(string))

	pub := models.Publication{
		Title:    req.Title,
		Content:  req.Content,
		URL:      req.URL,
		SourceID: req.SourceID,
		Status:   "new",
		AddedBy:  uid,
	}

	if err := db.DB.Create(&pub).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "create failed"})
		return
	}
	c.JSON(http.StatusCreated, pub)
}

func UpdatePublication(c *gin.Context) {
	id := c.Param("id")
	var req models.CreatePublicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result := db.DB.Model(&models.Publication{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"title":     req.Title,
			"content":   req.Content,
			"url":       req.URL,
			"source_id": req.SourceID,
		})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "updated"})
}

func DeletePublication(c *gin.Context) {
	id := c.Param("id")
	result := db.DB.Where("id = ?", id).Delete(&models.Publication{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "delete failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.Status(http.StatusNoContent)
}

func UpdatePublicationStatus(c *gin.Context) {
	id := c.Param("id")
	var req models.UpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result := db.DB.Model(&models.Publication{}).
		Where("id = ?", id).
		Update("status", req.Status)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"})
		return
	}
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "status updated"})
}
