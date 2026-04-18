"use strict";

/** @param {import('sequelize').QueryInterface} queryInterface */
/** @param {import('sequelize')} Sequelize */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("users", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      nama: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(191), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      role: {
        type: Sequelize.ENUM("admin", "pengawas"),
        allowNull: false,
        defaultValue: "pengawas",
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.createTable("households", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      kepala_keluarga: { type: Sequelize.STRING(160), allowNull: false },
      alamat: { type: Sequelize.TEXT, allowNull: false },
      rt_rw: { type: Sequelize.STRING(32), allowNull: true },
      jumlah_anggota: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      pendapatan_per_bulan: { type: Sequelize.DECIMAL(14, 2), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("micro_programs", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      nama_program: { type: Sequelize.STRING(200), allowNull: false },
      jenis_program: { type: Sequelize.STRING(64), allowNull: false },
      deskripsi: { type: Sequelize.TEXT, allowNull: true },
      tanggal_mulai: { type: Sequelize.DATEONLY, allowNull: true },
      tanggal_selesai: { type: Sequelize.DATEONLY, allowNull: true },
      status: {
        type: Sequelize.ENUM("aktif", "selesai", "draft"),
        allowNull: false,
        defaultValue: "draft",
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("work_areas", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      nama_area: { type: Sequelize.STRING(160), allowNull: false },
      deskripsi: { type: Sequelize.TEXT, allowNull: true },
      latitude: { type: Sequelize.FLOAT, allowNull: false },
      longitude: { type: Sequelize.FLOAT, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("inventory_items", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      nama_item: { type: Sequelize.STRING(160), allowNull: false },
      kategori: { type: Sequelize.STRING(120), allowNull: true },
      satuan: { type: Sequelize.STRING(32), allowNull: false },
      stok_saat_ini: { type: Sequelize.FLOAT, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("education_contents", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      judul: { type: Sequelize.STRING(200), allowNull: false },
      kategori: { type: Sequelize.STRING(64), allowNull: false },
      isi: { type: Sequelize.TEXT("long"), allowNull: true },
      media_url: { type: Sequelize.STRING(512), allowNull: true },
      published_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("workers", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      nama: { type: Sequelize.STRING(160), allowNull: false },
      tanggal_lahir: { type: Sequelize.DATEONLY, allowNull: true },
      jenis_kelamin: { type: Sequelize.STRING(20), allowNull: true },
      alamat: { type: Sequelize.TEXT, allowNull: true },
      no_telepon: { type: Sequelize.STRING(32), allowNull: true },
      status_keluarga: { type: Sequelize.STRING(64), allowNull: true },
      kemampuan_utama: {
        type: Sequelize.ENUM("petani", "pembersih", "pengrajin"),
        allowNull: false,
      },
      household_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "households", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.createTable("program_assignments", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      program_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "micro_programs", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      tanggal_mulai: { type: Sequelize.DATEONLY, allowNull: true },
      tanggal_selesai: { type: Sequelize.DATEONLY, allowNull: true },
      status: { type: Sequelize.STRING(64), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("work_schedules", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      program_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "micro_programs", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      work_area_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "work_areas", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      tanggal: { type: Sequelize.DATEONLY, allowNull: false },
      jam_mulai: { type: Sequelize.TIME, allowNull: false },
      jam_selesai: { type: Sequelize.TIME, allowNull: false },
      shift_label: { type: Sequelize.STRING(120), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("schedule_assignments", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      schedule_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "work_schedules", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("daily_logs", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      schedule_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "work_schedules", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      tanggal: { type: Sequelize.DATEONLY, allowNull: false },
      hadir: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      deskripsi_aktivitas: { type: Sequelize.TEXT, allowNull: true },
      luas_area_dibersihkan: { type: Sequelize.FLOAT, allowNull: true },
      volume_sampah: { type: Sequelize.FLOAT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("field_issues", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      schedule_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "work_schedules", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      reported_by_user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      tanggal: { type: Sequelize.DATEONLY, allowNull: false },
      deskripsi_masalah: { type: Sequelize.TEXT, allowNull: false },
      status: {
        type: Sequelize.ENUM("open", "resolved"),
        allowNull: false,
        defaultValue: "open",
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("work_evidence", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      daily_log_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "daily_logs", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      jenis: {
        type: Sequelize.ENUM("before", "after"),
        allowNull: false,
      },
      file_path: { type: Sequelize.STRING(512), allowNull: false },
      uploaded_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      validated_by_user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      status_validasi: {
        type: Sequelize.ENUM("pending", "approved", "rejected"),
        allowNull: false,
        defaultValue: "pending",
      },
      catatan_validasi: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("incentive_records", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      daily_log_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "daily_logs", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      nominal_upah: { type: Sequelize.FLOAT, allowNull: false },
      jenis_insentif: { type: Sequelize.STRING(120), allowNull: true },
      periode_tanggal: { type: Sequelize.DATEONLY, allowNull: true },
      status: {
        type: Sequelize.ENUM("pending", "paid"),
        allowNull: false,
        defaultValue: "pending",
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("monthly_income_summaries", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      tahun: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      bulan: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false },
      total_upah: { type: Sequelize.FLOAT, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });
    await queryInterface.addConstraint("monthly_income_summaries", {
      fields: ["worker_id", "tahun", "bulan"],
      type: "unique",
      name: "uniq_monthly_income_worker_period",
    });

    await queryInterface.createTable("rewards", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      jenis_reward: { type: Sequelize.STRING(120), allowNull: false },
      kriteria: { type: Sequelize.TEXT, allowNull: true },
      tanggal_diberikan: { type: Sequelize.DATEONLY, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("production_records", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      program_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "micro_programs", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      work_area_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "work_areas", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      inventory_item_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "inventory_items", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      jumlah: { type: Sequelize.FLOAT, allowNull: false },
      tanggal_produksi: { type: Sequelize.DATEONLY, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("distribution_records", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      inventory_item_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "inventory_items", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      household_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "households", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      jumlah: { type: Sequelize.FLOAT, allowNull: false },
      tanggal_distribusi: { type: Sequelize.DATEONLY, allowNull: false },
      tujuan: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("program_stats", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      program_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "micro_programs", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      periode_tanggal: { type: Sequelize.DATEONLY, allowNull: false },
      total_pekerja_aktif: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      total_luas_area: { type: Sequelize.FLOAT, allowNull: true },
      total_volume_sampah: { type: Sequelize.FLOAT, allowNull: true },
      total_produksi: { type: Sequelize.FLOAT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });

    await queryInterface.createTable("productivity_trends", {
      id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      worker_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: "workers", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      periode_mulai: { type: Sequelize.DATEONLY, allowNull: false },
      periode_selesai: { type: Sequelize.DATEONLY, allowNull: false },
      jumlah_tugas_selesai: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      total_upah: { type: Sequelize.FLOAT, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP") },
    });
  },

  async down(queryInterface) {
    const tables = [
      "productivity_trends",
      "program_stats",
      "distribution_records",
      "production_records",
      "rewards",
      "monthly_income_summaries",
      "incentive_records",
      "work_evidence",
      "field_issues",
      "daily_logs",
      "schedule_assignments",
      "work_schedules",
      "program_assignments",
      "workers",
      "education_contents",
      "inventory_items",
      "work_areas",
      "micro_programs",
      "households",
      "users",
    ];
    for (const t of tables) {
      await queryInterface.dropTable(t);
    }
  },
};
