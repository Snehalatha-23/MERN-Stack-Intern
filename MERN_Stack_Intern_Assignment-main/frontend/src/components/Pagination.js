import React from 'react';
import { Pagination as BootstrapPagination, Row, Col, Form } from 'react-bootstrap';

/**
 * Pagination Component
 * Reusable pagination component with page size selector
 */

const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
  showPageSizeSelector = true,
  showInfo = true,
  className = '',
  size = 'md'
}) => {
  // Don't render if there's only one page or no items
  if (totalPages <= 1 && totalItems <= pageSize) {
    return null;
  }

  // Calculate displayed items range
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const delta = 2; // Number of pages to show around current page
    const range = [];
    const rangeWithDots = [];

    // Calculate start and end page numbers
    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages, currentPage + delta);

    // Add page numbers to range
    for (let i = start; i <= end; i++) {
      range.push(i);
    }

    // Add first page and ellipsis if needed
    if (start > 1) {
      rangeWithDots.push(1);
      if (start > 2) {
        rangeWithDots.push('...');
      }
    }

    // Add the main range
    rangeWithDots.push(...range);

    // Add ellipsis and last page if needed
    if (end < totalPages) {
      if (end < totalPages - 1) {
        rangeWithDots.push('...');
      }
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const pageNumbers = getPageNumbers();

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage && !isLoading) {
      onPageChange(page);
    }
  };

  // Handle page size change
  const handlePageSizeChange = (newPageSize) => {
    if (onPageSizeChange && !isLoading) {
      onPageSizeChange(parseInt(newPageSize));
    }
  };

  return (
    <div className={`d-flex flex-column flex-lg-row justify-content-between align-items-center gap-3 ${className}`}>
      {/* Info and Page Size Selector */}
      <Row className="w-100 w-lg-auto align-items-center">
        {/* Items Info */}
        {showInfo && (
          <Col xs={12} lg="auto" className="text-center text-lg-start mb-2 mb-lg-0">
            <span className="text-muted small">
              {totalItems === 0 ? (
                'No items found'
              ) : (
                <>
                  Showing {startItem.toLocaleString()} to {endItem.toLocaleString()} of {totalItems.toLocaleString()} entries
                </>
              )}
            </span>
          </Col>
        )}

        {/* Page Size Selector */}
        {showPageSizeSelector && onPageSizeChange && (
          <Col xs={12} lg="auto" className="text-center text-lg-end">
            <div className="d-flex align-items-center justify-content-center justify-content-lg-end gap-2">
              <span className="text-muted small">Show:</span>
              <Form.Select
                size="sm"
                value={pageSize}
                onChange={(e) => handlePageSizeChange(e.target.value)}
                disabled={isLoading}
                style={{ width: 'auto' }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </Form.Select>
              <span className="text-muted small">per page</span>
            </div>
          </Col>
        )}
      </Row>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <BootstrapPagination 
          size={size} 
          className="mb-0"
          style={{ '--bs-pagination-disabled-opacity': isLoading ? '0.5' : '0.6' }}
        >
          {/* First Page */}
          <BootstrapPagination.First
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1 || isLoading}
          />

          {/* Previous Page */}
          <BootstrapPagination.Prev
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || isLoading}
          />

          {/* Page Numbers */}
          {pageNumbers.map((pageNum, index) => {
            if (pageNum === '...') {
              return (
                <BootstrapPagination.Ellipsis 
                  key={`ellipsis-${index}`} 
                  disabled={isLoading}
                />
              );
            }

            return (
              <BootstrapPagination.Item
                key={pageNum}
                active={pageNum === currentPage}
                onClick={() => handlePageChange(pageNum)}
                disabled={isLoading}
              >
                {pageNum}
              </BootstrapPagination.Item>
            );
          })}

          {/* Next Page */}
          <BootstrapPagination.Next
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || isLoading}
          />

          {/* Last Page */}
          <BootstrapPagination.Last
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages || isLoading}
          />
        </BootstrapPagination>
      )}
    </div>
  );
};

export default Pagination;